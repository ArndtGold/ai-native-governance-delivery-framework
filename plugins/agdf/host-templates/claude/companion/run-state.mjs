// Run view reader (SD SDD-010): obtains the Core run view through the plugin runtime's read-only
// `run-view` command and maps it to the companion's runs. The companion derives no run semantics of
// its own: status, gate path, missing approval, next step and figure come from the status card's
// evaluator. Only a revised version that waits for its decision comes before them (withWaitingRevision).
// Process access is injected by the host ({ run(argv, init) }, as `$.process` provides).
// With the plugin data directory the same read carries the root's companion events from Core's single
// journal reader (run run-71aa7dbb, SD SDD-003, SDD-004).

import { EVENT_KINDS } from './events.mjs';

export const RUN_VIEW_SCHEMA = 'run-view/1';
export const RUN_VIEW_TIMEOUT_MS = 10_000;
// Why a run-view read failed; each has a catalog text under `unreadable` (shown with the failure).
export const READ_FAILURE_REASONS = Object.freeze(['timeout', 'unavailable', 'exit', 'malformed', 'source_changed']);
// Store reasons of a read that may succeed on the next attempt (a write during the read, the read
// budget); they keep the last good view, marked stale, like a failed read (CR delta review RV-1).
export const TRANSIENT_STORE_REASONS = Object.freeze(['source_changed', 'timeout']);
// Evaluation errors of a single run that make the whole view incomplete (a write during its read).
export const TRANSIENT_RUN_REASONS = Object.freeze(['source_changed']);
// The internal steps between an approved TP and QA, shown as the build phase in the gate bar.
export const BUILD_GATES = Object.freeze(['Brownfield Analysis', 'CD+Tests', 'CR']);
export const isStructured = route => route === 'structured_delivery' || route === 'structured_slice';
const TEXT_LIMIT = 240;
const clip = text => { const value = String(text ?? ''); return value.length > TEXT_LIMIT ? `${value.slice(0, TEXT_LIMIT - 1)}…` : value; };

// An absolute path in either form; the run view refuses a relative data root, which would cost the
// whole read, so the companion then reads without events instead.
const isAbsolutePath = path => typeof path === 'string' && /^(?:[A-Za-z]:[\\/]|[\\/])/u.test(path);

// The only command the companion runs: the read-only run view of one project root, with the root's
// event history when the plugin data directory is known.
export function runViewArgv({ pluginRoot, root, language, runIds = [], dataDir = null }) {
  return ['node', `${pluginRoot}/runtime/agdf-local.js`, 'run-view', '--dir', root, '--json', '--language', language,
    ...runIds.flatMap(runId => ['--run', runId]), ...(isAbsolutePath(dataDir) ? ['--companion-data', dataDir] : [])];
}

// The run view's event history as the companion keeps it: null when the view carries none (no data
// directory), unavailable for a history it cannot use, else its events in journal order.
export function eventHistory(events) {
  if (events === undefined || events === null) return null;
  if (events?.state !== 'available' || !Array.isArray(events.items)) return { state: 'unavailable', items: [] };
  return { state: 'available', items: events.items.filter(item => typeof item?.id === 'string' && EVENT_KINDS.includes(item.kind)) };
}

// One run-view entry as the companion's run.
export function companionRun(entry) {
  return Object.freeze({
    id: entry.run_id,
    revision_id: entry.revision_id ?? null,
    lifecycle: entry.lifecycle,
    evaluated: entry.evaluated === true,
    gate: entry.current_gate ?? null,
    route: entry.mode ?? null,
    updatedAt: entry.last_activity ?? '',
    missing: entry.missing_approval ?? 'none',
    next: entry.next_step ?? '',
    nextText: entry.next_step_text ?? '',
    blockingText: entry.blocking_text ?? '',
    path: Object.freeze((entry.path ?? []).map(({ gate, status }) => Object.freeze({ gate, status }))),
    figure: entry.figure,
    // Bound documents changed after recording (SDD-008), as the run view reports them.
    drift: Object.freeze((entry.drift ?? []).map(item => Object.freeze({ ...item }))),
    // The authored objective, never the status card's run title or a template text.
    objective: clip(entry.objective ?? ''),
    // The run's stable human title (registered UR heading, else the authored objective); empty while
    // only the run id could name it. The goal is the objective in the display language where the UR
    // states one.
    title: clip(entry.run_title ?? ''),
    goal: clip(entry.goal ?? entry.objective ?? ''),
  });
}

// The run with its decision on a revised version, while that decision is due: the newest event of the run
// presented the complete revised version of an approved document for the run's current revision. The
// decision comes first, because every step on the previous version may be lost, so the run waits for this
// approval instead of naming its ordinary step or its block. Any newer event of the run and any newer
// revision end the wait. The Codex card follows the same rule (CompanionCard.tsx, revisionWaiting).
// `events` is the event history of the same read, never the pane's list, which each turn clears.
export function withWaitingRevision(run, events) {
  if (run.lifecycle !== 'active' || !run.evaluated) return run;
  const latest = (events?.items ?? []).filter(event => event.run_id === run.id).at(-1);
  if (latest?.kind !== 'approval_requested' || !latest.source_revision || !latest.gate
    || !latest.revision_id || latest.revision_id !== run.revision_id) return run;
  return Object.freeze({ ...run, waitingRevision: latest, missing: `Approval: ${latest.gate}`, next: '', nextText: '',
    figure: { mood: 'wartet', reason: { key: 'waitingApproval', gate: latest.gate } } });
}

// One planned UR of the run view: no run yet, so it carries no gate path. `coverage` is its planning
// state (draft, ready, or one that needs clarification).
export function companionPlan(entry) {
  return Object.freeze({ id: entry.plan_id, title: clip(entry.title ?? ''), coverage: entry.coverage ?? 'draft',
    goal: clip(entry.goal ?? ''), updatedAt: entry.last_change ?? '' });
}

// stdout of the command as a snapshot: { status, root, runs, unreadable, diagnosis, readAt }.
// status is ok, no_control, unavailable (store diagnosis with reason) or failed (no usable view).
export function snapshotFromRunView(stdout, { now }) {
  let view;
  try { view = JSON.parse(stdout); } catch { return { status: 'failed', runs: [], unreadable: [], readAt: now, error: 'malformed' }; }
  if (view?.schema_version !== RUN_VIEW_SCHEMA || !Array.isArray(view.runs) || !view.store) {
    return { status: 'failed', runs: [], unreadable: [], readAt: now, error: 'malformed' };
  }
  // A readable view whose runs are unusable still carries the events it read before them (SD SDD-003):
  // they reach the pane and toasts now, while durable facts wait for a view that can confirm them.
  const events = eventHistory(view.events);
  if (view.store.status === 'unavailable' && TRANSIENT_STORE_REASONS.includes(view.store.reason)) {
    return { status: 'failed', runs: [], unreadable: [], readAt: now, error: view.store.reason, events };
  }
  // A run read while its files changed (after the run view's bounded retries) makes the view incomplete;
  // like a transient store failure it keeps the last good view instead of showing that run as blocked.
  // A single run that ran into the read budget is not transient: it stays that run's own reason, so the
  // other runs are still shown.
  const changedRun = view.runs.find(run => TRANSIENT_RUN_REASONS.includes(run?.evaluation_error));
  if (changedRun) return { status: 'failed', runs: [], unreadable: [], readAt: now, error: changedRun.evaluation_error, events };
  const status = view.store.status === 'ok' ? 'ok' : view.store.status === 'no_control' ? 'no_control' : 'unavailable';
  return {
    status,
    root: view.root,
    // The realpath MCP resolves for this root; a view without it compares the root's own spelling only.
    canonicalRoot: typeof view.canonical_root === 'string' && view.canonical_root ? view.canonical_root : null,
    reason: view.store.reason ?? null,
    // The run folders of an unsupported store, which the run view counts without reading them (AC-002).
    runFolders: Number.isSafeInteger(view.store.run_folders) && view.store.run_folders > 0 ? view.store.run_folders : null,
    runs: view.runs.filter(entry => entry.valid !== false && entry.listed !== false).map(entry => withWaitingRevision(companionRun(entry), events)),
    // Planned URs that are no run yet; a run view without the field has none.
    planned: (Array.isArray(view.planned) ? view.planned : []).filter(entry => typeof entry?.plan_id === 'string').map(companionPlan),
    unreadable: (view.diagnosis?.unreadable ?? []).map(({ run_id, reason }) => ({ id: run_id, reason })),
    diagnosis: view.diagnosis ?? null,
    // The root's companion events of the same read, read before its runs (SD SDD-003).
    events,
    // A run that ran into the read budget may read on the next attempt: the adapter keeps no
    // fingerprint for such a view, so the next check reads again instead of waiting for a file change.
    retry: view.runs.some(run => run?.evaluation_error === 'timeout'),
    readAt: now,
  };
}

// Runs the command through the host and never throws: a process failure, a timeout or malformed
// output is a failed snapshot with its cause, which the adapter settles as stale.
export async function readSnapshot(processes, { pluginRoot, root, language, runIds = [], dataDir = null, now, clock = () => Date.now() }) {
  let ran;
  const started = await clock();
  try {
    ran = await processes.run(runViewArgv({ pluginRoot, root, language, runIds, dataDir }), { timeoutMs: RUN_VIEW_TIMEOUT_MS });
  } catch {
    // `$.process.run` rejects when the command cannot start or is still running at the timeout; its
    // message format is not specified, so the elapsed time tells the two apart (CR finding CIR-06).
    const elapsed = (await clock()) - started;
    return { status: 'failed', runs: [], unreadable: [], readAt: now, error: elapsed >= RUN_VIEW_TIMEOUT_MS ? 'timeout' : 'unavailable' };
  }
  if (ran.exitCode !== 0 && ran.exitCode !== 2) return { status: 'failed', runs: [], unreadable: [], readAt: now, error: 'exit' };
  return snapshotFromRunView(ran.stdout, { now });
}

// A transient failure keeps the last good snapshot, marked stale with the failed read time (AC-006).
export function settleSnapshot(previous, next) {
  if (next.status !== 'failed' || !previous || previous.status === 'failed') return next;
  return { ...previous, stale: { failedAt: next.readAt, error: next.error } };
}
