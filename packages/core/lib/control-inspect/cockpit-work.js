import { readCockpitArchive, archiveRows } from './cockpit-archive.js';
import { readWorkInventory } from '../control-state/planned-inventory.js';
import { digest, canonicalJson } from '../control-state/approval-command-contract.js';
import { COCKPIT_WORK_SECTIONS as sections } from './cockpit-list.js';
import { evaluateGateCheck } from '../control-evaluation/gate-check.js';
import { isInventoryReadBoundary } from '../control-state/run-inventory-reader.js';
import { runClosure } from '../control-state/run-operations.js';
import { projectCockpitAssessment } from './run-classification.js';
import { projectWorkSituation } from './work-situation.js';

function assessActiveRun({ root, run, state, canEvaluate }) {
  let report;
  if (canEvaluate) {
    try {
      report = evaluateGateCheck(root, { runId: run.run_id, ignoreRunIdEnv: true });
    } catch (error) {
      if (isInventoryReadBoundary(error)) throw error;
      // Keep the row, but do not claim a verified assessment.
    }
  }
  const assessment = report ? projectCockpitAssessment(report, run.meta.lifecycle).state : 'unconfirmed';
  const situation = projectWorkSituation({
    assessment, gate: report?.current_gate, blockingReason: report?.blocking_reason,
    missingApproval: report?.missing_approval, persistedGate: report ? state.current_gate : undefined,
    persistedNext: state.next_allowed_action, nextAllowedAction: report?.next_allowed_action,
    closureOutcome: runClosure(run.content)?.outcome,
  });
  if (!report) return { work_situation: situation };
  return { work_situation: situation, current_gate: report.current_gate, decision: report.status,
    missing: report.missing_approval, next_action: report.next_allowed_action };
}

// Compatibility DTO for the existing list/session protocol. The explicit layout
// discriminator changes policy: order and per-row source identity come from Core,
// never a Markdown table, stored rank, or adapter-specific lifecycle database.
export function projectCockpitWork(root) {
  const inventory = readWorkInventory(root, { language: 'de', includePresentation: true, assessActiveRun });
  if (inventory.state === 'unavailable') return { state: 'error', code: 'work_inventory_unavailable', data: null };
  const entries = inventory.entries.map(row => {
    const planned = row.kind === 'planned';
    const section = planned ? sections[1] : row.lifecycle === 'active' || row.lifecycle === null ? sections[0] : sections[2];
    const key = planned ? row.plan_id : row.run_id;
    return { kind: row.kind, identity: row.identity, section, key, original_key: key, title: planned ? row.title : row.presentation?.name || key,
      ...(!planned ? { title_source: row.presentation?.name ? 'ur' : 'run_id', objective: row.objective ?? null,
        last_activity: row.last_activity, seal: row.presentation?.seal ?? 'unconfirmed', lifecycle: row.lifecycle, attention_code: row.attention.code } : {}),
      stored_status: planned ? ({ ready: 'Bereit zur Übergabe', draft: 'UR in Klärung', recovery_required: 'Wiederherstellung erforderlich', unconfirmed: 'Zuordnung ungeklärt', unavailable: 'Quelle nicht verfügbar' })[row.coverage]
        : row.attention.label, scope: planned ? 'UR-Planung' : 'Run', priority: row.priority ?? null,
      stored_next_step: planned ? row.actions.join(' · ') : row.next_action ?? '', source_links: row.source.path,
      current_spec: null, source: row.source, coverage: row.coverage, actions: row.actions,
      handoff_ready: planned ? row.handoff_ready : false, planning_origins: row.planning_origins ?? [],
      selectable: planned ? row.source.digest !== null && row.coverage !== 'unavailable' : row.valid, authorizes: false };
  });
  let archive = null;
  try { archive = readCockpitArchive(root); } catch (error) { inventory.findings.push({ code: error.code ?? 'archive_invalid', section: 'archive' }); inventory.state = 'partial'; }
  entries.push(...archiveRows(archive));
  return { state: inventory.state === 'partial' ? 'partial' : entries.length ? 'available' : 'empty',
    code: inventory.state === 'partial' ? 'work_inventory_partial' : null,
    data: { kind: 'work', layout: 'run-folders-v1', entries, diagnostics: inventory.findings,
      source_path: '.agdf/control/', content_digest: digest(canonicalJson(inventory)).slice(7),
      counts: Object.fromEntries(sections.map(section => [section, entries.filter(row => row.section === section).length])),
      planning_references: inventory.planning_references, authorizes: false } };
}
