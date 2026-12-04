import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { withOwnedFileLockWait, atomicWrite } from '../owned-file-lock.js';
import { RUN_ID_PATTERN, REVISION_ID_PATTERN } from '../control-state/run-identity.js';
import { DIGEST_PATTERN } from '../control-state/approval-command-contract.js';
import { isActivityId } from './activity.js';

// The two MCP connections have different identities. Codex hook observations
// join the Cockpit's opaque display receipt to the native chat that opened it.
// Only an exact final assistant message confirms a full Markdown delivery.
const lifetime = 30 * 60_000;
const limit = 256;
const uuid = value => typeof value === 'string' && REVISION_ID_PATTERN.test(value);
const digest = value => typeof value === 'string' && DIGEST_PATTERN.test(value);
const textDigest = text => createHash('sha256').update(text.trim()).digest('hex');
const tool = /^mcp__(?:plugin_agdf_)?agdf(?:[-_]cockpit)?__agdf_(cockpit|prepare)$/u;

function storePath(root, create) {
  if (!isAbsolute(root) || !lstatSync(root).isDirectory()) throw Error('unavailable');
  const directory = join(root, 'companion');
  if (create) mkdirSync(directory, { recursive: true, mode: 0o700 });
  if (!lstatSync(directory).isDirectory()) throw Error('unavailable');
  return join(directory, 'codex-chat-delivery.json');
}
function rows(path, now) {
  try {
    const stat = lstatSync(path);
    if (!stat.isFile() || stat.size > 256 * 1024) throw Error('unavailable');
    const items = JSON.parse(readFileSync(path, 'utf8'));
    if (!Array.isArray(items) || items.length > limit) throw Error('unavailable');
    return items.filter(row => row && Number.isSafeInteger(row.until) && row.until > now && row.until <= now + lifetime);
  } catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}
function observeResult(input, chat, turn, until) {
  const type = tool.exec(input.tool_name)?.[1];
  const result = input.tool_response?.structuredContent;
  if (!result || input.tool_response.isError || !type) return null;
  if (type === 'cockpit') {
    const receipt = result.next_calls?.find(call => call.tool === 'agdf_cockpit_read' && call.arguments?.operation === 'display_status');
    const display = receipt?.arguments?.display_id;
    return uuid(display) && digest(result.target?.target_id) ? { chat, display, target: result.target.target_id, until } : null;
  }
  const delivered = result.presentation_delivery, bound = result.binding;
  if (result.outcome !== 'accepted' || result.historical_effect || bound?.kind !== 'presentation.deliver'
    || delivered?.mode !== 'full_markdown' || delivered.historical_delivery || !uuid(delivered.presentation_id)
    || !uuid(bound.expected_revision_id) || delivered.revision_id !== bound.expected_revision_id
    || !digest(bound.target_id) || typeof bound.run_id !== 'string' || !RUN_ID_PATTERN.test(bound.run_id)
    || !digest(delivered.material_version) || !['UR', 'PRD', 'SD', 'TP'].includes(delivered.gate)
    || typeof delivered.text !== 'string' || !delivered.text.includes('Approval: ' + delivered.gate)) return null;
  return { chat, turn, until, target: bound.target_id, run: bound.run_id, revision: delivered.revision_id,
    gate: delivered.gate, material: delivered.material_version, presentation: delivered.presentation_id,
    text: textDigest(delivered.text), confirmed: false };
}
export function observeChatDelivery(root, input, now = Date.now()) {
  const chat = input?.session_id, turn = input?.turn_id, event = input?.hook_event_name;
  if (!isActivityId(chat) || !isActivityId(turn)) return;
  const result = event === 'PostToolUse' && observeResult(input, chat, turn, now + lifetime);
  if (!result && event !== 'Stop' && event !== 'Interrupt') return;
  try {
    const path = storePath(root, Boolean(result));
    withOwnedFileLockWait(path, () => {
      let items = rows(path, now);
      if (result) {
        items = items.filter(row => result.display ? row.display !== result.display
          : !(row.chat === chat && row.target === result.target && row.run === result.run));
        items = [...items.slice(1 - limit), result];
      } else {
        if (!items.some(row => row.chat === chat && row.turn === turn && row.confirmed === false)) return;
        const text = event === 'Stop' && typeof input.last_assistant_message === 'string' && textDigest(input.last_assistant_message);
        items = items.flatMap(row => {
          if (row.chat !== chat || row.turn !== turn || row.confirmed !== false) return [row];
          return text === row.text ? [{ ...row, confirmed: true }] : [];
        });
      }
      atomicWrite(path, JSON.stringify(items));
    }, { waitMs: 250 });
  } catch { /* Missing host evidence leaves navigation available. */ }
}
export function chatDecisionShown(root, display, binding, now = Date.now()) {
  if (!binding?.material || !uuid(display)) return false;
  try {
    const items = rows(storePath(root, false), now);
    const view = items.find(row => row.display === display && row.target === binding.target_id);
    return !!view && items.some(row => row.chat === view.chat && row.target === view.target && row.confirmed === true
      && row.run === binding.run_id && row.revision === binding.revision_id && row.gate === binding.gate && row.material === binding.material);
  } catch { return false; }
}
