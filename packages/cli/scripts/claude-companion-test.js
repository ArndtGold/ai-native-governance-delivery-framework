import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { deriveFigureState } from "../../core/lib/companion/figure-state.js";
import { claudePluginDataRoot } from "../lib/mcp-lifecycle/plugin-runtime.js";
import { resolveConfiguredChatLanguage } from "../../core/lib/resources/context.js";

// The Claude companion's logic (companion core T-006, SD SDD-010): the run view reader and its
// process boundary, the turn overlay, assignment, localization from the central catalog, gate bar,
// views, figure, notices, status line, persistence and chat-run navigation. Run semantics come from
// the Core run view; its entries here carry the Core-derived figure, as the run-view command emits.
const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));
const companionDir = join(repoRoot, "plugins", "agdf", "host-templates", "claude", "companion");
const companion = name => import(pathToFileURL(join(companionDir, name)).href);
const { BUILD_GATES, READ_FAILURE_REASONS, RUN_VIEW_TIMEOUT_MS, companionPlan, companionRun, isStructured, readSnapshot, runViewArgv, settleSnapshot, snapshotFromRunView } = await companion("run-state.mjs");
const { displayState, runState, MOODS } = await companion("state.mjs");
const { assignRun, namedRun, openRuns, pickPlan, stepSelection } = await companion("assignment.mjs");
const { chatLocale, companionLabels, label, settingLocale } = await companion("localization.mjs");
const { condensedGateBar, fullGateBar, gateBar, gateMarks } = await companion("gate-bar.mjs");
const { FIGURE_TEXT, figureSvg, observeFigure } = await companion("figure.mjs");
const { CHIME, chimeClip, noticeText, observeNotice, observedRun, statusText } = await companion("notice.mjs");
const { ACTIVITY_KINDS, buildPanelView, goalLine, terminalText } = await companion("view.mjs");
const { STATE_FILE, parseCompanionState, pluginDataDir, serializeCompanionState } = await companion("persistence.mjs");
const registry = JSON.parse(readFileSync(join(repoRoot, "plugins", "agdf", "meta", "agdf-interaction-locales.json"), "utf8"));
const labels = companionLabels(registry);

// A run-view entry as the command emits it, and the companion's run of it with the Core figure.
const PATH = ["UR", "PRD", "SD", "TP", "QA", "UAT", "OR"];
const path = (current, { done = PATH.indexOf(current) } = {}) => PATH.map((gate, at) => ({ gate, status: at < done ? "fulfilled" : gate === current ? "current" : "open" }));
const revision = "0cc42104-b583-42a1-ad99-ebaa57da3e80";
const entry = (overrides = {}) => ({ run_id: "r", revision_id: revision, title: "Show the run state.", lifecycle: "active", valid: true, evaluated: true, status: "open",
  current_gate: "SD", mode: "structured_delivery", last_activity: "2026-10-26T08:00:00.000Z", missing_approval: "none", blocking_reason: "none",
  blocking_text: "keine", next_step: "Draft the SD.", next_step_text: "Das SD entwerfen.", user_action_required: "no", path: path("SD"), ...overrides });
const run = (overrides = {}) => { const value = entry({ completion_confirmed: overrides.lifecycle === 'completed', ...overrides }); return companionRun({ ...value, figure: deriveFigureState(value) }); };
const structured = (gate, overrides = {}) => run({ current_gate: gate, path: path("QA", { done: 4 }).map(row => row.gate === "QA" ? { ...row, status: "open" } : row), ...overrides });
const snapshot = (runs, extra = {}) => ({ status: "ok", root: "/fixture", runs, unreadable: [], readAt: Date.parse("2026-10-26T08:10:00Z"), ...extra });
const view = (input, locale = "de") => buildPanelView({ sessionStartedAt: Date.parse("2026-10-26T08:00:00Z"), selection: null, now: 1000,
  registry, labels, locale, columns: 60, ...input });
const activity = (gate = "SD") => [{ target_id: "/fixture", run_id: "r", revision_id: revision, gate, expires_at: 2000 }];

// SCN-022 / SDD-010: the only process call is the read-only run view; failures never become a self-derived state.
{
  const runView = (runs, store = { status: "ok", reason: null }, diagnosis = { unreadable: [], counts: { unreadable: 0 } }) =>
    JSON.stringify({ schema_version: "run-view/1", root: "C:/p", language: "de", store, counts: null, diagnosis, runs, authorizes: false });
  const calls = [];
  const processes = results => ({ run: async (argv, init) => { calls.push({ argv, init }); const next = results.shift(); if (next instanceof Error) throw next; return next; } });
  const argv = runViewArgv({ pluginRoot: "C:/plugin", root: "C:/p", language: "de", runIds: ["picked"] });
  assert.deepEqual(argv, ["node", "C:/plugin/runtime/agdf-local.js", "run-view", "--dir", "C:/p", "--json", "--language", "de", "--run", "picked"]);
  // Run run-71aa7dbb (SDD-004): with the plugin data directory the same read carries this root's events.
  assert.deepEqual(runViewArgv({ pluginRoot: "C:/plugin", root: "C:/p", language: "de", dataDir: "C:/data/agdf-agdf" }).slice(-2),
    ["--companion-data", "C:/data/agdf-agdf"]);
  const withEvents = events => snapshotFromRunView(JSON.stringify({ ...JSON.parse(runView([])), ...(events === undefined ? {} : { events }) }), { now: 1 }).events;
  assert.equal(withEvents(undefined), null, "a view without events carries none");
  assert.deepEqual(withEvents({ state: "available", items: [{ id: "a", kind: "approval_requested", at: null }, { id: 7, kind: "approval_requested" }, { id: "b", kind: "guess" }] }),
    { state: "available", items: [{ id: "a", kind: "approval_requested", at: null }] }, "only events of a known kind with an id");
  assert.deepEqual([withEvents({ state: "unavailable", items: [] }), withEvents({ state: "available" }), withEvents("x")],
    [{ state: "unavailable", items: [] }, { state: "unavailable", items: [] }, { state: "unavailable", items: [] }], "an unusable history is unavailable");
  // CR finding CR-01: a readable view whose runs are unusable keeps its events; CR-06: a relative data
  // directory would fail the whole read, so the companion then reads without events.
  const transient = snapshotFromRunView(JSON.stringify({ ...JSON.parse(runView([], { status: "unavailable", reason: "source_changed" })),
    events: { state: "available", items: [{ id: "u", kind: "effect_unknown", at: null }] } }), { now: 1 });
  assert.deepEqual([transient.status, transient.events.items.map(item => item.id)], ["failed", ["u"]]);
  assert.equal(runViewArgv({ pluginRoot: "C:/plugin", root: "C:/p", language: "de", dataDir: "relative/data" }).includes("--companion-data"), false);
  assert.deepEqual(runViewArgv({ pluginRoot: "/plugin", root: "/p", language: "de", dataDir: "/home/u/.claude/plugins/data/agdf-agdf" }).slice(-2),
    ["--companion-data", "/home/u/.claude/plugins/data/agdf-agdf"]);
  const ok = await readSnapshot(processes([{ exitCode: 0, stdout: runView([{ ...entry(), figure: deriveFigureState(entry()) },
    { run_id: "legacy", valid: false, evaluated: true, findings: ["AGDF_RUN_VERSION_UNSUPPORTED"] }], undefined,
    { unreadable: [{ run_id: "legacy", reason: "run_version_unsupported" }], counts: { unreadable: 1 } }), stderr: "" }]),
    { pluginRoot: "C:/plugin", root: "C:/p", language: "de", runIds: ["picked"], now: 5 });
  assert.deepEqual(calls.at(-1), { argv, init: { timeoutMs: RUN_VIEW_TIMEOUT_MS } });
  assert.equal(RUN_VIEW_TIMEOUT_MS, 10_000);
  assert.deepEqual([ok.status, ok.runs.map(item => item.id), ok.unreadable, ok.readAt], ["ok", ["r"], [{ id: "legacy", reason: "run_version_unsupported" }], 5]);
  assert.equal(ok.runs[0].figure.mood, "laeuft", "the figure comes from the run view");
  // The host clock as $.clock.now() gives it: one reading before and one after the call.
  const clockOf = elapsed => { const readings = [100, 100 + elapsed]; return async () => readings.shift(); };
  const read = (result, elapsed = 0) => readSnapshot(processes([result]), { pluginRoot: "C:/plugin", root: "C:/p", language: "en", now: 9, clock: clockOf(elapsed) });
  assert.deepEqual([(await read({ exitCode: 2, stdout: runView([], { status: "no_control", reason: null }) })).status], ["no_control"]);
  const layout = await read({ exitCode: 2, stdout: runView([], { status: "unavailable", reason: "control_layout_unsupported" }) });
  assert.deepEqual([layout.status, layout.reason, layout.runFolders], ["unavailable", "control_layout_unsupported", null]);
  // AC-002 (T-004, T-013 finding F2): the run folders of an unsupported store are carried, a missing or
  // non-positive count is none.
  for (const [runFolders, expected] of [[189, 189], [0, null], ["189", null], [-1, null]]) {
    const counted = await read({ exitCode: 2, stdout: runView([], { status: "unavailable", reason: "control_layout_unsupported", run_folders: runFolders }) });
    assert.equal(counted.runFolders, expected, `run_folders ${JSON.stringify(runFolders)}`);
  }
  // CR finding CIR-06: a rejection is a timeout only after the whole budget elapsed, whatever its text says.
  const shown = { exit: "Run-Ansicht-Befehl endete mit einem Fehler", timeout: "Lesen des Kontrollordners dauerte zu lange",
    unavailable: "Run-Ansicht konnte nicht abgerufen werden", malformed: "Run-Ansicht lieferte ein unerwartetes Ergebnis",
    source_changed: "Kontrollordner hat sich beim Lesen geändert" };
  for (const [result, error, elapsed] of [[{ exitCode: 1, stdout: "", stderr: "usage" }, "exit"], [new Error("process killed"), "timeout", RUN_VIEW_TIMEOUT_MS],
    [new Error("spawn node ENOENT"), "unavailable"], [new Error("runtime/agdf-local.js could not start"), "unavailable", 40],
    [new Error("process timed out"), "unavailable", RUN_VIEW_TIMEOUT_MS - 1], [{ exitCode: 0, stdout: "{not json", stderr: "" }, "malformed"],
    [{ exitCode: 0, stdout: JSON.stringify({ schema_version: "run-view/2", runs: [], store: {} }), stderr: "" }, "malformed"],
    // CR delta review RV-1: a write during the read or the read budget is transient and keeps the last good view.
    [{ exitCode: 2, stdout: runView([], { status: "unavailable", reason: "source_changed" }), stderr: "" }, "source_changed"],
    [{ exitCode: 2, stdout: runView([], { status: "unavailable", reason: "timeout" }), stderr: "" }, "timeout"],
    [{ exitCode: 0, stdout: runView([{ ...entry(), evaluated: false, evaluation_error: "source_changed", figure: { mood: "blockiert", reason: { key: "unreadable", reason: "source_changed" } } }]), stderr: "" }, "source_changed"]]) {
    const failed = await read(result, elapsed);
    assert.deepEqual([failed.status, failed.error, failed.runs.length], ["failed", error, 0], `failure ${error}`);
    const kept = settleSnapshot(ok, failed);
    assert.deepEqual([kept.status, kept.runs.length, kept.stale.error], ["ok", 1, error], `the last good view stays, marked stale (${error})`);
    const without = view({ snapshot: settleSnapshot(null, failed) });
    assert.deepEqual([without.mood, without.message, without.runId], ["bereit", `Run-Ansicht nicht verfügbar: ${shown[error]}`, undefined],
      `without any view the companion names the failure and its reason (${error})`);
  }
  assert.deepEqual(Object.keys(shown).sort(), [...READ_FAILURE_REASONS].sort(), "every read failure reason is shown");
  const unknown = view({ snapshot: settleSnapshot(null, { status: "failed", runs: [], unreadable: [], readAt: 1, error: "spawn EACCES C:\\secret" }) });
  assert.equal(unknown.message, `Run-Ansicht nicht verfügbar: ${shown.unavailable}`, "an unknown failure text is never shown raw");
  assert.equal(snapshotFromRunView(runView([{ ...entry({ run_id: "x" }), figure: deriveFigureState(entry()) }]), { now: 1 }).runs[0].nextText, "Das SD entwerfen.");
}

// The turn overlay: a main-loop turn shows läuft, except that waiting and building runs keep their mood.
{
  const waiting = run({ missing_approval: "Approval: SD" });
  assert.deepEqual(displayState(waiting, { isTurnActive: true }), { mood: "wartet", reason: { key: "waitingApproval", gate: "SD" } });
  assert.deepEqual(displayState(run({ user_action_required: "yes" }), { isTurnActive: true }), { mood: "wartet", reason: { key: "waitingDecision", gate: "SD" } });
  for (const overrides of [{ status: "blocked", blocking_reason: "AGDF_SD_DECISIONS_OPEN" }, {}, { lifecycle: "completed" }]) {
    assert.deepEqual(displayState(run(overrides), { isTurnActive: true }), { mood: "laeuft", reason: { key: "turnActive" } }, JSON.stringify(overrides));
  }
  assert.deepEqual(displayState(waiting), { mood: "wartet", reason: { key: "waitingApproval", gate: "SD" } });
  assert.deepEqual(runState(null), { mood: "bereit", reason: { key: "idle" } });
  assert.deepEqual(MOODS, ["laeuft", "baut", "wartet", "blockiert", "fertig", "bereit"]);
  for (const gate of BUILD_GATES) assert.deepEqual(displayState(structured(gate), { isTurnActive: true }), { mood: "baut", reason: { key: "building", gate } });
}

// SCN-007: assignment per session.
{
  const start = Date.parse("2026-10-26T08:00:00.000Z");
  const before = run({ run_id: "before", last_activity: "2026-10-26T07:59:59.000Z" });
  const changedA = run({ run_id: "a", last_activity: "2026-10-26T08:00:00.000Z" });
  const changedB = run({ run_id: "b", last_activity: "2026-10-26T08:05:00.000Z" });
  const legacy = run({ run_id: "legacy", last_activity: null });
  const doneInSession = run({ run_id: "done", lifecycle: "completed", last_activity: "2026-10-26T08:06:00.000Z" });
  assert.deepEqual(assignRun({ runs: [before, changedA, changedB], sessionStartedAt: start }).run.id, "b");
  assert.equal(assignRun({ runs: [before, changedA, changedB, doneInSession], sessionStartedAt: start }).run.id, "done", "a run completed in this session stays assigned");
  const remembered = assignRun({ runs: [before, legacy], sessionStartedAt: start, selection: "before" });
  assert.deepEqual([remembered.run.id, remembered.origin, remembered.dropSelection], ["before", "selected", false]);
  assert.equal(assignRun({ runs: [before, changedA], sessionStartedAt: start, selection: "before" }).origin, "session", "a change in this session wins over the selection");
  const none = assignRun({ runs: [before, legacy], sessionStartedAt: start });
  assert.deepEqual([none.run, none.origin, none.open.map(item => item.id)], [null, "none", ["before", "legacy"]]);
  assert.equal(assignRun({ runs: [before], sessionStartedAt: start, selection: "gone" }).dropSelection, true);
  assert.equal(assignRun({ runs: [before, doneInSession], sessionStartedAt: Date.parse("2026-10-26T09:00:00Z"), selection: "done" }).dropSelection, true, "a remembered run that is no longer open is dropped");
  assert.deepEqual(openRuns([doneInSession, legacy, before]).map(item => item.id), ["before", "legacy"]);
  assert.equal(stepSelection(openRuns([before, changedA, changedB]), "b", 1), "a");
  assert.equal(stepSelection(openRuns([before, changedA, changedB]), "b", -1), "before");
  assert.equal(stepSelection([], "x", 1), null);
}

// SCN-017 / SD SDD-004: every text comes from the catalog's companion section; no locale file of its own.
assert.equal(existsSync(join(companionDir, "locales.json")), false, "the companion keeps no text file of its own");
assert.equal(existsSync(join(companionDir, "core.mjs")), false, "the companion keeps no Core bridge");
assert.deepEqual(Object.keys(labels.locales).sort(), Object.keys(registry.locales).sort());
assert.equal(labels.fallbackLocale, registry.fallbackLocale);
assert.equal(label(labels, "de", "fields.position", { position: 2, count: 5 }), "2 von 5 offenen Runs");
assert.equal(label(labels, "de", "missing.key"), "missing.key");
{
  const used = new Set();
  for (const name of readdirSync(companionDir).filter(file => file.endsWith(".mjs"))) {
    const source = readFileSync(join(companionDir, name), "utf8");
    for (const match of source.matchAll(/\bt\(\s*['"]([A-Za-z]+(?:\.[A-Za-z]+)+)['"]/gu)) used.add(match[1]);
    assert.doesNotMatch(source, /^\s*import\s[^;]*from\s*['"](?!\.\/)/mu, `${name} imports only companion modules`);
  }
  assert.ok(used.size > 20, "the companion's static label keys are found");
  for (const key of used) for (const locale of ["de", "en"]) {
    assert.notEqual(label(labels, locale, key), key, `${locale} catalog copy for ${key}`);
  }
}

// AC-005 / SCN-003: German views from the run view; gate bar and fields per width.
{
  const at = "2026-10-26T08:01:00Z";
  const waiting = view({ snapshot: snapshot([run({ missing_approval: "Approval: SD", last_activity: at })]) });
  // For an approval the turn block says what to do, so the next step moves behind the (i).
  assert.deepEqual([waiting.stateLabel, waiting.reason, waiting.nextStep, waiting.gateBar], ["Ich warte auf deine Freigabe", "Freigabe ausstehend: Lösungsdesign", null,
    "✓UR ✓PRD ●SD ○TP ○CD+Tests ○QA ○UAT ○OR"]);
  assert.equal(view({ snapshot: snapshot([run({ missing_approval: "Approval: SD" })], { stale: { failedAt: 1 } }) }).stateLabel, "wartet");
  assert.deepEqual(waiting.info.at(-1), { label: "Nächster Schritt", text: "Das SD entwerfen." });
  const blocked = view({ snapshot: snapshot([run({ status: "blocked", blocking_reason: "AGDF_RUN_SEAL_MISMATCH", blocking_text: "Siegel verletzt", last_activity: at })]) });
  assert.deepEqual([blocked.stateLabel, blocked.reason], ["blockiert", "Lösungsdesign: Siegel verletzt"], "the status card's blocking text, also for doctor blocks");
  const working = view({ snapshot: snapshot([run({ last_activity: at })]) });
  // Owner request of 2026-11-12: "läuft" named no activity. A working run says what is up next while it
  // rests and what is being done while a main-loop turn runs; the reason field keeps the Core wording.
  assert.deepEqual([working.stateLabel, working.resting, working.reason, view({ snapshot: snapshot([run({ last_activity: at })]) }, "en").reason],
    ["SD-Entwurf steht an", true, "Als Nächstes: Lösungsdesign", "Next: Solution design"]);
  assert.equal(view({ snapshot: snapshot([run({ last_activity: at })]), activity: activity() }).reason, "Claude arbeitet gerade an diesem Turn");
  const building = view({ snapshot: snapshot([structured("CD+Tests", { last_activity: at })]) });
  assert.deepEqual([building.mood, building.stateLabel, building.reason], ["baut", "Umsetzung steht an", "In Arbeit: Implementierung und Tests"]);
  // The turn line says what the reason would, so the terminal names it once.
  assert.ok(terminalText(building, { labels, locale: "de" }).includes("(o_o) ⚒ Umsetzung steht an\nNeues Vorhaben · Strukturierte Lieferung · Schritt 5 von 8\nAls Nächstes: Implementierung und Tests · Sag mir im Chat, wenn ich weitermachen soll."));
  const buildingNow = view({ snapshot: snapshot([structured("CD+Tests", { last_activity: at })]), activity: activity("CD+Tests") });
  assert.deepEqual([buildingNow.stateLabel, buildingNow.resting, buildingNow.turn.who, buildingNow.turn.what], ["baut und testet", false, "Einen Augenblick", "Ich arbeite gerade daran: Implementierung und Tests"]);
  // Owner request of 2026-11-11: a run is named by its title, never by its id; the panel says whose
  // move it is and what the gate decides, and states the goal in the display language.
  {
    const titled = { run_title: "Status card path marks only one current gate", goal: "Der Pfad zeigt nie mehr als einen aktuellen Eintrag.", objective: "The path never shows more than one current entry.", last_activity: at };
    const approval = view({ snapshot: snapshot([run({ ...titled, missing_approval: "Approval: SD" })]) });
    assert.deepEqual([approval.name, approval.route, approval.objective], ["Status card path marks only one current gate", "Strukturierte Lieferung · Schritt 3 von 8",
      "Der Pfad zeigt nie mehr als einen aktuellen Eintrag."], "title, path with position, and the goal in the display language");
    assert.deepEqual(approval.turn, { tone: "you", who: "Du bist dran", what: "Lösungsdesign (SD) freigeben", how: "Im Chat mit „Approval: SD“", gate: "SD" });
    assert.equal(approval.rationale, registry.locales.de.gateRationale.SD, "what the gate in question decides");
    assert.deepEqual(view({ snapshot: snapshot([run({ ...titled, missing_approval: "Approval: SD" })]) }, "en").turn,
      { tone: "you", who: "Your turn", what: "Approve Solution design (SD)", how: "In the chat with “Approval: SD”", gate: "SD" });
    const decision = view({ snapshot: snapshot([run({ ...titled, user_action_required: "yes" })]) });
    assert.deepEqual([decision.stateLabel, decision.turn.tone, decision.turn.what, decision.turn.how],
      ["Ich warte auf deine Entscheidung", "you", "Entscheidung treffen: Lösungsdesign (SD)", null]);
    assert.deepEqual(working.turn, { tone: "next", who: "Als Nächstes", what: "Entwurf: Lösungsdesign (SD)", how: "Sag mir im Chat, wenn ich weitermachen soll.", gate: "SD" },
      "a resting run says what is up next and how to carry on");
    assert.deepEqual([blocked.turn.tone, blocked.turn.who, blocked.turn.what, blocked.rationale], ["halt", "Blockiert", "Lösungsdesign (SD): Siegel verletzt", null],
      "a blocked run names its block instead of the gate's purpose");
    const finished = view({ snapshot: snapshot([run({ lifecycle: "completed", status: "pass", current_gate: "OR", last_activity: at })]) });
    assert.deepEqual([finished.turn, finished.rationale], [null, null], "a completed run is nobody's move");
    // While a main-loop turn runs, the same run says what is being done and asks for a moment.
    const overlaid = view({ snapshot: snapshot([run({ last_activity: at })]), activity: activity() });
    assert.deepEqual([overlaid.stateLabel, overlaid.resting, overlaid.rationale], ["schreibt am SD-Entwurf", false, registry.locales.de.gateRationale.SD]);
    assert.deepEqual(overlaid.turn, { tone: "claude", who: "Einen Augenblick", what: "Ich bereite einen Entwurf für dich vor: Lösungsdesign (SD)", how: null, gate: "SD" });
    assert.ok(terminalText(overlaid, { labels, locale: "de" }).includes("(o_o) … schreibt am SD-Entwurf\nNeues Vorhaben · Strukturierte Lieferung · Schritt 3 von 8\nEinen Augenblick: Ich bereite einen Entwurf für dich vor: Lösungsdesign (SD)"));
    assert.deepEqual(view({ snapshot: snapshot([run({ last_activity: at })]), activity: activity() }, "en").turn,
      { tone: "claude", who: "One moment", what: "I'm preparing a draft for you: Solution design (SD)", how: null, gate: "SD" });
    // The pane draws the run's own state, never the turn overlay; the texts follow the turn all the same.
    const paneNow = view({ snapshot: snapshot([run({ last_activity: at })]), activity: activity(), showRunState: true });
    assert.deepEqual([paneNow.mood, paneNow.stateLabel, paneNow.turn.who, paneNow.resting], ["laeuft", "schreibt am SD-Entwurf", "Einen Augenblick", false]);
    // Even matching activity does not override a blocked Run.
    const blockedTurn = view({ snapshot: snapshot([run({ status: "blocked", blocking_reason: "AGDF_RUN_SEAL_MISMATCH", blocking_text: "Siegel verletzt", last_activity: at })]), activity: activity() });
    assert.deepEqual([blockedTurn.stateLabel, blockedTurn.turn, blockedTurn.resting], ["blockiert", blocked.turn, false]);
    assert.ok(terminalText(blockedTurn, { labels, locale: "de" }).includes("blockiert"));
    // Every step has its own wording; a step the table does not know is named, and nothing says "läuft".
    const stepView = (gate, isTurnActive, mode = "structured_delivery", locale = "de") =>
      view({ snapshot: snapshot([run({ current_gate: gate, mode, last_activity: at })]), activity: isTurnActive ? activity(gate) : [], showRunState: true }, locale);
    const worded = [
      ["UR", "schreibt am UR-Entwurf", "UR-Entwurf steht an"], ["PRD", "schreibt am PRD-Entwurf", "PRD-Entwurf steht an"],
      ["TP", "schreibt am TP-Entwurf", "TP-Entwurf steht an"], ["Brownfield Review", "analysiert den Bestand", "Bestandsanalyse steht an"],
      ["Brownfield Analysis", "analysiert den Bestand", "Bestandsanalyse steht an"], ["Mode/Slice Decision", "wählt den Lieferweg", "Lieferweg steht an"],
      ["CD+Tests", "baut und testet", "Umsetzung steht an"], ["Quick Task Execution", "baut und testet", "Umsetzung steht an"],
      ["Verified Change Execution", "baut und testet", "Umsetzung steht an"], ["CR", "prüft den Code", "Code-Prüfung steht an"],
      ["QA", "prüft die Qualität", "Qualitätsprüfung steht an"], ["UAT", "bereitet die Abnahme vor", "Abnahme steht an"],
      ["OR", "schließt ab", "Abschluss steht an"], ["Something New", "arbeitet an: Something New", "Something New steht an"]];
    for (const [gate, busy, next] of worded) {
      assert.deepEqual([stepView(gate, true).stateLabel, stepView(gate, false).stateLabel], [busy, next], gate);
      for (const isTurnActive of [true, false]) for (const locale of ["de", "en"]) {
        const shown = stepView(gate, isTurnActive, "structured_delivery", locale);
        for (const text of [shown.stateLabel, shown.turn.who, shown.turn.what]) assert.ok(text && !/\{\w+\}|activity\.|turn\./u.test(text), `${locale} ${gate}: ${text}`);
      }
    }
    assert.deepEqual(Object.keys(ACTIVITY_KINDS).sort(), ["Brownfield Analysis", "Brownfield Review", "CD+Tests", "CR", "Mode/Slice Decision", "OR", "PRD", "QA", "Quick Task Execution", "SD", "TP", "UAT", "UR", "Verified Change Execution"]);
    // An internal step is named by its title alone; a document or approval gate keeps its short name.
    assert.deepEqual([stepView("Brownfield Review", false).turn.what, stepView("QA", false).turn.what, stepView("CD+Tests", true, "structured_delivery", "en").turn.what],
      ["Brownfield-Prüfung", "Qualitätssicherung (QA)", "I'm working on it: Implementation and tests"]);
    // Without a title the panel says "new run", and the run id stays a reference line at the end.
    assert.deepEqual([working.name, working.runId, working.objective], ["Neues Vorhaben", "r", ""]);
    const lines = terminalText(approval, { labels, locale: "de" }).split("\n");
    assert.ok(lines.indexOf("Status card path marks only one current gate · Strukturierte Lieferung · Schritt 3 von 8") < lines.indexOf("r · In dieser Sitzung geändert"),
      "the name stands before the run id");
    assert.ok(lines.includes("Du bist dran: Lösungsdesign (SD) freigeben · Im Chat mit „Approval: SD“"));
    assert.ok(lines.includes("(-_-) ⧗ Ich warte auf deine Freigabe"), "the state line carries no second reason");
    // Owner request of 2026-11-12: the goal stands in sight under the run's name, before whose move it
    // is; the gate's purpose and a step that only repeats the approval sit behind the (i), closed by default.
    assert.equal(approval.goal, "Der Pfad zeigt nie mehr als einen aktuellen Eintrag.");
    assert.ok(lines.indexOf("Status card path marks only one current gate · Strukturierte Lieferung · Schritt 3 von 8") + 1 === lines.indexOf("Ziel: Der Pfad zeigt nie mehr als einen aktuellen Eintrag.")
      && lines.indexOf("Ziel: Der Pfad zeigt nie mehr als einen aktuellen Eintrag.") + 1 === lines.indexOf("Du bist dran: Lösungsdesign (SD) freigeben · Im Chat mit „Approval: SD“"), "name, goal, then whose move it is");
    assert.deepEqual(approval.info, [
      { label: "Wozu dieses Gate da ist", text: registry.locales.de.gateRationale.SD },
      { label: "Nächster Schritt", text: "Das SD entwerfen." }], "a goal shown whole is not repeated behind the (i)");
    assert.deepEqual([approval.isInfoExpanded, approval.nextStep], [false, null]);
    for (const hidden of ["Wozu dieses Gate da ist:", "Nächster Schritt:"]) assert.ok(!lines.some(line => line.startsWith(hidden)), `${hidden} stays behind the (i)`);
    const opened = terminalText(view({ snapshot: snapshot([run({ ...titled, missing_approval: "Approval: SD" })]), isInfoExpanded: true }), { labels, locale: "de" }).split("\n");
    assert.deepEqual(opened.filter(line => /^(Ziel|Wozu dieses Gate da ist|Nächster Schritt):/u.test(line)),
      ["Ziel: Der Pfad zeigt nie mehr als einen aktuellen Eintrag.", `Wozu dieses Gate da ist: ${registry.locales.de.gateRationale.SD}`, "Nächster Schritt: Das SD entwerfen."]);
    const workingTitled = view({ snapshot: snapshot([run({ ...titled })]) });
    assert.deepEqual([workingTitled.nextStep, workingTitled.info.map(item => item.label)], ["Das SD entwerfen.", ["Wozu dieses Gate da ist"]],
      "while Claude works the next step says something new and stays in sight");
    // About two pane lines of a long goal, cut at a word; the whole goal is the first entry behind the (i).
    const long = "Der Pfad einer Statuskarte zeigt nie mehr als einen aktuellen Eintrag. Solange ein früheres Gate des Pfads das aktuelle ist, bleibt der Routen-Eintrag dahinter offen.";
    const cut = view({ snapshot: snapshot([run({ ...titled, goal: long })]), columns: 40 });
    assert.deepEqual([cut.goal, cut.info[0]], ["Der Pfad einer Statuskarte zeigt nie mehr als einen aktuellen Eintrag. Solange…", { label: "Ziel", text: long }]);
    assert.ok(cut.goal.length <= 80 && goalLine(long, 200) === long && goalLine("kurz", 10) === "kurz", "the cut follows the pane width");
    // Chat language en with English artefacts: no localized summary, so the goal is the Run document's objective.
    const english = view({ snapshot: snapshot([run({ run_title: titled.run_title, goal: titled.objective, objective: titled.objective, missing_approval: "Approval: SD", last_activity: at })]) }, "en");
    assert.deepEqual([english.goal, english.turn.who, english.info.map(item => item.label)], ["The path never shows more than one current entry.", "Your turn", ["What this gate decides", "Next step"]]);
    assert.ok(terminalText(english, { labels, locale: "en" }).includes("Objective: The path never shows more than one current entry.\nYour turn: Approve Solution design (SD)"));
    assert.deepEqual([blocked.nextStep, blocked.info], ["Das SD entwerfen.", []], "a blocked untitled run has nothing behind the (i)");
    // A goal that only repeats the title is not said twice; a gate without a catalog title keeps its name.
    assert.equal(view({ snapshot: snapshot([run({ run_title: "Same text.", goal: "Same text.", last_activity: at })]) }).objective, "");
    const review = view({ snapshot: snapshot([run({ ...titled, current_gate: "Unknown Step", mode: "undecided", path: [{ gate: "UR", status: "fulfilled" }] })]) });
    assert.deepEqual([review.turn.what, review.route, review.rationale], ["Unknown Step", "Lieferweg noch offen", null], "before the path is decided only that is said");
    assert.equal(view({ snapshot: snapshot([run({ ...titled, mode: "quick_task", path: [{ gate: "UR", status: "fulfilled" }, { gate: "Compact Delivery", status: "current" }] })]) }).route,
      "Compact Delivery · Schritt 2 von 2");
    // The open-run list names runs too; an untitled one adds its short id to stay distinguishable.
    const earlier = { last_activity: "2026-10-26T07:00:00Z" };
    const listed = view({ snapshot: snapshot([run({ ...earlier, run_id: "a", run_title: "First undertaking" }), run({ ...earlier, run_id: "run-921ef1f8-9792-4392-a2ea-6eb63c50bde6" })]) });
    assert.deepEqual(listed.openRuns.map(item => item.name).sort(), ["First undertaking", "Neues Vorhaben · run-921ef1f8"]);
  }
  const done = view({ snapshot: snapshot([run({ lifecycle: "completed", status: "pass", current_gate: "OR", last_activity: at })]) });
  assert.deepEqual([done.stateLabel, done.nextStep], ["fertig", null]);
  assert.equal(view({ snapshot: snapshot([run({ run_id: "old", last_activity: "2026-10-26T07:00:00Z" })]) }).message, "Kein Run zugeordnet");
  // No run at all, every run completed, or a mix with ended runs: only the second claims "all done".
  assert.deepEqual(["message", "hint"].map(key => view({ snapshot: snapshot([]) })[key]),
    ["Startaufstellung leer.", "Erzähl mir im Chat, was du vorhast – ich mach den ersten Run startklar."]);
  // Runs finished before this session started, so none is assigned to the chat.
  const earlier = { last_activity: "2026-10-26T07:00:00Z" };
  const allDone = view({ snapshot: snapshot([run({ ...earlier, run_id: "a", lifecycle: "completed" }), run({ ...earlier, run_id: "b", lifecycle: "completed" })]) });
  assert.deepEqual([allDone.message, allDone.hint, allDone.idle], ["Alle Runs im Ziel. 🏁", "Was steht als Nächstes an? Sag's mir im Chat.", true]);
  assert.equal(view({ snapshot: snapshot([run({ ...earlier, run_id: "a", lifecycle: "completed" })]) }, "en").message, "All runs across the line. 🏁");
  const partlyEnded = view({ snapshot: snapshot([run({ ...earlier, run_id: "a", lifecycle: "completed" }), run({ ...earlier, run_id: "b", lifecycle: "abandoned" })]) });
  assert.deepEqual([partlyEnded.message, partlyEnded.hint], ["Keine offenen Runs in diesem Projekt.", undefined], "an abandoned run did not finish");
  assert.deepEqual([allDone.allDone, view({ snapshot: snapshot([]) }).allDone, partlyEnded.allDone], [true, undefined, undefined], "only all-done shows the tablet");
  // Only a readable project without an assigned run idles (blinks); failures and reading stay still.
  assert.equal(view({ snapshot: snapshot([]) }).idle, true);
  assert.equal(view({ snapshot: snapshot([run({ run_id: "old", last_activity: "2026-10-26T07:00:00Z" })]) }).idle, true);
  assert.equal(view({ snapshot: snapshot([], { unreadable: [{ id: "broken", reason: "run_state_invalid" }] }) }).idle, false);
  assert.equal(view({ snapshot: null }).idle, undefined);
  assert.equal(view({ snapshot: { status: "failed", runs: [], unreadable: [], readAt: 1 } }).idle, undefined);
  const noControl = view({ snapshot: { status: "no_control", root: "C:\\Workspace\\voice-projekt", runs: [], unreadable: [], readAt: 1 } });
  // Owner request of 2026-11-12: a project without AGDF is invited to start; the checked path and the
  // finding sit behind the (i), and the figure smiles, blinks and holds the start sign.
  assert.deepEqual([noControl.message, noControl.hint, noControl.invite, noControl.idle, noControl.isInfoExpanded],
    ["AGDF ist in diesem Projekt noch nicht eingerichtet.", "Sag mir im Chat, wenn du AGDF hier nutzen möchtest – ich richte es mit dir ein.", true, true, false]);
  assert.deepEqual(noControl.info, [{ label: "Geprüfter Projektordner", text: "C:\\Workspace\\voice-projekt" }, { label: "Befund", text: "Kein AGDF-Kontrollordner in „voice-projekt“." }]);
  const invited = terminalText(noControl, { labels, locale: "de" }).split("\n");
  assert.deepEqual(invited.slice(0, 4), ["PIT", "(^_^)/ bereit", "AGDF ist in diesem Projekt noch nicht eingerichtet.", "Sag mir im Chat, wenn du AGDF hier nutzen möchtest – ich richte es mit dir ein."]);
  assert.ok(!invited.some(line => line.includes("voice-projekt")), "the path stays behind the (i)");
  const invitedOpen = terminalText(view({ snapshot: { status: "no_control", root: "C:\\Workspace\\voice-projekt", runs: [], unreadable: [], readAt: 1 }, isInfoExpanded: true }), { labels, locale: "de" });
  assert.ok(invitedOpen.includes("Geprüfter Projektordner: C:\\Workspace\\voice-projekt\nBefund: Kein AGDF-Kontrollordner in „voice-projekt“."));
  assert.deepEqual(["message", "invite"].map(key => view({ snapshot: { status: "no_control", root: "/p", runs: [], unreadable: [], readAt: 1 } }, "en")[key]), ["AGDF isn't set up in this project yet.", true]);
  for (const other of [view({ snapshot: snapshot([]) }), view({ snapshot: null })]) assert.equal(other.invite, undefined, "only a project without AGDF is invited");
  const layout = view({ snapshot: { status: "unavailable", reason: "control_layout_unsupported", runs: [], unreadable: [], readAt: 1 } });
  assert.equal(layout.message, "Run-Status nicht lesbar: Aufbau des Kontrollordners nicht unterstützt");
  // AC-002 (T-004): with counted run folders the unsupported store names count and reason, never "Keine offenen Runs".
  const counted = view({ snapshot: { status: "unavailable", reason: "control_layout_unsupported", runFolders: 189, runs: [], unreadable: [], readAt: 1 } });
  assert.equal(counted.message, "189 Runs nicht lesbar: Aufbau des Kontrollordners nicht unterstützt");
  assert.equal(view({ snapshot: { status: "unavailable", reason: "control_layout_unsupported", runFolders: 189, runs: [], unreadable: [], readAt: 1 } }, "en").message,
    "189 runs not readable: control folder layout not supported");
  // AC-002 / AC-003: unreadable runs are named with count and reason, beside the readable ones.
  const legacyOnly = view({ snapshot: snapshot([], { unreadable: [{ id: "legacy", reason: "run_version_unsupported" }] }) });
  assert.equal(legacyOnly.message, "1 Runs nicht lesbar: Run in einem älteren Format erfasst");
  const mixed = view({ snapshot: snapshot([run({ missing_approval: "Approval: SD", last_activity: at })], { unreadable: [{ id: "legacy", reason: "run_version_unsupported" }] }) });
  assert.deepEqual([mixed.stateLabel, mixed.unreadableHint], ["Ich warte auf deine Freigabe", "1 Runs nicht lesbar: Run in einem älteren Format erfasst"]);
  assert.ok(terminalText(mixed, { labels, locale: "de" }).includes("1 Runs nicht lesbar"));
  for (const item of [waiting, blocked, working, building, done, legacyOnly, mixed]) {
    for (const english of ["waiting", "blocked", "Next step", "Approval pending"]) assert.ok(!JSON.stringify(item).includes(english), `German view carries no ${english}`);
  }
  // Every text field of the German views is free of the companion catalog's English-only copy, and both
  // locales carry the same keys (the check main had, CR finding C6).
  const leaves = (value, prefix = "") => Object.entries(value ?? {}).flatMap(([key, item]) => (item && typeof item === "object"
    ? leaves(item, `${prefix}${key}.`) : [[`${prefix}${key}`, item]]));
  const enLeaves = new Map(leaves(labels.locales.en)), deLeaves = new Map(leaves(labels.locales.de));
  assert.deepEqual([...deLeaves.keys()].sort(), [...enLeaves.keys()].sort(), "German and English companion keys agree");
  const englishOnly = new Set([...enLeaves].filter(([key, value]) => deLeaves.get(key) !== value).map(([, value]) => value));
  assert.ok(englishOnly.size > 50, "the English-only copy is found");
  const fields = ["title", "stateLabel", "reason", "message", "hint", "unreadableHint", "origin", "openCount", "nextStep", "readAt", "stale", "eventsHint",
    "name", "route", "rationale"];
  let compared = 0;
  for (const item of [waiting, blocked, working, building, done, noControl, layout, legacyOnly, mixed]) {
    for (const [field, value] of [...fields.map(key => [key, item[key]]), ...["who", "what", "how"].map(key => [`turn.${key}`, item.turn?.[key]])]) {
      if (typeof value !== "string") continue;
      compared += 1;
      assert.equal(englishOnly.has(value), false, `German panel shows English ${field}: ${value}`);
    }
  }
  assert.ok(compared >= 25, "the German view fields are compared");
  for (const columns of [40, 60]) assert.ok(view({ snapshot: snapshot([run({ last_activity: at })]), columns }).gateBar.length <= columns, `gate bar fits ${columns}`);
}

// Follow-up SCN-001 / SCN-006: the gate bar draws the status card's path and adds the build phase on structured paths.
{
  const marks = gateMarks(run());
  assert.equal(fullGateBar(marks), "✓UR ✓PRD ●SD ○TP ○CD+Tests ○QA ○UAT ○OR");
  assert.deepEqual([gateBar(marks, 40), gateBar(marks, 38)], [fullGateBar(marks), "✓✓●○○○○○ SD"]);
  assert.ok(!/\n/u.test(gateBar(marks, 10)), "the gate bar never wraps into two lines");
  assert.equal(fullGateBar(gateMarks(structured("CD+Tests"))), "✓UR ✓PRD ✓SD ✓TP ●CD+Tests ○QA ○UAT ○OR");
  assert.equal(gateBar(gateMarks(structured("CD+Tests")), 38), "✓✓✓✓●○○○ CD+Tests", "below its width the condensed form names the current mark");
  const completed = run({ lifecycle: "completed", current_gate: "OR", path: PATH.map(gate => ({ gate, status: "fulfilled" })) });
  assert.equal(fullGateBar(gateMarks(completed)), "✓UR ✓PRD ✓SD ✓TP ✓CD+Tests ✓QA ✓UAT ✓OR");
  const compact = (route, rows) => fullGateBar(gateMarks(run({ mode: route, path: rows })));
  assert.equal(compact("quick_task", [{ gate: "UR", status: "fulfilled" }, { gate: "Compact Delivery", status: "current" }]), "✓UR ●Compact Delivery");
  assert.equal(compact("verified_change", [{ gate: "UR", status: "fulfilled" }, { gate: "Verified Change", status: "fulfilled" }, { gate: "OR", status: "blocked" }]), "✓UR ✓Verified Change ●OR");
  assert.equal(compact("undecided", [{ gate: "UR", status: "current" }]), "●UR");
  assert.equal(condensedGateBar(gateMarks(run({ path: [] }))), "", "a summarized run has no path");
}

// SCN-018: shared artwork, blink cadence, bounded gestures and still pose.
const wellFormed = svg => { const stack = []; for (const match of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/gu)) {
  const [, close, name, self] = match; if (self) continue; if (close) { if (stack.pop() !== name) return false; } else stack.push(name); } return stack.length === 0; };
for (const mood of Object.keys(FIGURE_TEXT)) {
  const moving = figureSvg(mood, { title: 'AGDF <x> & "y"', gate: "QA", gesture: true });
  const still = figureSvg(mood, { still: true, gate: "QA", gesture: true });
  assert.ok(wellFormed(moving) && wellFormed(still), `${mood} SVG is well-formed`);
  assert.match(still, /url\(#metal\).*url\(#visor\)/su);
  assert.match(still, /data-crew="vest"/u);
  assert.match(still, /data-crew="headset"/u);
  assert.equal(/<animate|<set\b/u.test(still), false, `${mood} still pose has no animation`);
  assert.ok(moving.length < 131072, "Svg source stays below the host limit");
  assert.ok(moving.includes("AGDF &lt;x&gt; &amp; &quot;y&quot;"), "title is escaped");
  assert.equal(moving.match(/dur="12s" repeatCount="indefinite"/gu)?.length, 2, "both eyes blink at the same cadence");
  assert.equal(moving.includes('dur="31s" repeatCount="indefinite"'), mood !== "wartet", "the approval nod replaces quiet head motion");
  assert.equal(moving.includes('repeatCount="1"'), ["baut", "blockiert", "fertig"].includes(mood));
  assert.ok(FIGURE_TEXT[mood], `${mood} has a terminal face`);
}
// Faces must still differ when animation is disabled, so expression is not color-only.
const stillFaces = Object.keys(FIGURE_TEXT).map(mood => figureSvg(mood, { still: true }).match(/<g fill="(#[a-f0-9]+)" stroke="\1"[\s\S]*?<\/g>\s*<path d="([^"]+)"/u)?.[2]);
assert.equal(stillFaces.filter(Boolean).length, 6);
assert.equal(new Set(stillFaces).size, 6, 'each mood has a distinct mouth shape in a still pose');
assert.match(figureSvg("wartet", { gate: "QA" }), />QA<\/text>/u);
for (const gate of ["UR", "PRD", "SD", "TP", "QA", "UAT"]) {
  const waiting = figureSvg("wartet", { gate, gesture: true });
  const lift = waiting.match(/data-accessory="approval-sign"><animateTransform [^>]*type="translate" values="([^"]+)" keyTimes="([^"]+)"[^>]*begin="0s" dur="([\d.]+)s" repeatCount="indefinite"/u);
  assert.ok(lift, `${gate} lifts the approval sign immediately and repeats`);
  const [, values, keyTimes, duration] = lift;
  const times = keyTimes.split(";").map(time => Number(time) * Number(duration));
  const poses = values.split(";");
  const starts = poses.flatMap((pose, index) => pose === "0 0" && poses[index + 1] !== "0 0" && poses[index + 1] !== undefined ? [index] : []);
  const rests = starts.slice(1).map((start, i) => Math.round(times[start] - times[starts[i] + 4]));
  rests.push(Math.round(Number(duration) - times[starts.at(-1) + 4]));
  assert.ok(starts.length > 2 && new Set(rests).size > 2 && rests.every(rest => rest >= 12 && rest <= 28), "repeat pauses vary between 12 and 28 seconds");
  assert.match(figureSvg("wartet", { gate }), /data-accessory="approval-sign"><animateTransform [^>]*begin="24s"/u, "an already seen decision resumes after a pause");
  const still = figureSvg("wartet", { gate, still: true, gesture: true });
  assert.ok(still.includes(`>${gate}</text>`));
  assert.doesNotMatch(still, /<animate/u);
}
assert.match(figureSvg("wartet", { gate: "OR", gesture: true }), /dur="2\.4s" repeatCount="1"/u);
for (const mood of ["baut", "fertig"]) {
  assert.match(figureSvg(mood, { gate: "UR", gesture: true }), /dur="2\.4s" repeatCount="1"/u, `${mood} transition has an observable duration`);
  assert.doesNotMatch(figureSvg(mood, { gate: "UR", gesture: true, still: true }), /<animate/u);
}
assert.doesNotMatch(figureSvg("wartet", { gate: "</text><script>" }), /<text|<script/u);
// Owner request of 2026-11-12: a working figure is never empty-handed, and the same rule holds at all four
// document gates. While Claude drafts UR, PRD, SD or TP the figure writes on that gate's clipboard (at TP
// it is the TP plan and keeps that name); a waiting figure holds its gate sign, a blocked one its warning,
// and a step without a document has no clipboard.
for (const gate of ["UR", "PRD", "SD", "TP"]) {
  const name = gate === "TP" ? "tp-plan" : "gate-board";
  const board = new RegExp(`data-accessory="${name}"`, "u");
  const drafting = figureSvg("laeuft", { workGate: gate, still: true });
  assert.ok(wellFormed(drafting));
  assert.match(drafting, new RegExp(`data-accessory="${name}"[\\s\\S]*>${gate}</text>`, "u"), `${gate} is named on the clipboard`);
  assert.match(drafting, /data-tool="planning-pen"/u);
  assert.doesNotMatch(drafting, /<animate/u);
  // The still pose shows the full sheet with the pen at rest; in motion the pen writes the three lines
  // one after another, each appearing behind it, and the sheet starts anew every nine seconds.
  assert.equal((drafting.match(/<path d="M146 \d+h\d+"\/>/gu) ?? []).length, 3, "the still sheet is full");
  const writing = figureSvg("laeuft", { workGate: gate });
  assert.match(writing, /data-tool="planning-pen"><animateTransform attributeName="transform" type="translate" values="-22 -17;4 -17;-22 -11;1 -11;-22 -5;-2 -5;0 0;0 0;-22 -17"[^>]*dur="9s" repeatCount="indefinite"/u, "the pen follows the lines and rests");
  assert.equal((writing.match(/<animate attributeName="stroke-dashoffset"[^>]*dur="9s" repeatCount="indefinite"/gu) ?? []).length, 3, "each line is written in turn");
  assert.match(writing, /data-sheet="lines"[^>]*><animate attributeName="opacity" values="1;1;0;1;1"/u, "the sheet fades before it starts anew");
  assert.doesNotMatch(writing, /dur="29s"/u, "no leftover of the former, nearly still TP plan");
  for (const mood of ["wartet", "blockiert", "baut", "fertig", "bereit"]) assert.doesNotMatch(figureSvg(mood, { workGate: gate, gate }), board, `${mood} at ${gate} drafts nothing`);
  const waiting = figureSvg("wartet", { workGate: gate, gate });
  assert.match(waiting, new RegExp(`<rect x="131" y="74"[\\s\\S]*>${gate}</text>`, "u"), `a waiting figure holds the ${gate} sign`);
  assert.doesNotMatch(waiting, /data-tool="planning-pen"/u);
}
assert.match(figureSvg("laeuft", { workGate: "PRD", still: true }), /<rect x="136" y="63" width="26"[^>]*\/>\s*<text x="149"/u, "a three-letter gate gets a wider label");
// While the run rests (nobody works on the step right now) the pen lies on the full sheet; the figure
// still blinks, since only the writing would claim work.
{
  const restingBoard = figureSvg("laeuft", { workGate: "PRD", resting: true });
  assert.equal((restingBoard.match(/<path d="M146 \d+h\d+"\/>/gu) ?? []).length, 3, "the resting sheet is full");
  assert.doesNotMatch(restingBoard, /dur="9s"/u, "nothing is being written");
  assert.match(restingBoard, /dur="12s"/u, "the figure still blinks");
}
for (const gate of ["Brownfield Review", "Mode/Slice Decision", "CD+Tests", "QA", undefined]) assert.doesNotMatch(figureSvg("laeuft", { workGate: gate }), /gate-board|tp-plan/u, `${gate} has no clipboard`);
assert.equal(view({ snapshot: snapshot([run({ last_activity: "2026-10-26T08:01:00Z" })]), showRunState: true }).workGate, "SD", "the pane hands the working gate to the figure");
// A blocked TP run shows the warning alone, like every other gate.
assert.doesNotMatch(figureSvg("blockiert", { workGate: "TP", gate: "TP" }), /tp-plan|planning-pen/u);
assert.match(figureSvg("blockiert", { workGate: "TP" }), /#ff9b8c/u);
const showcase = figureSvg("laeuft", { workGate: "TP", showcase: true });
assert.match(showcase, /data-accessory="tp-plan"/u);
assert.match(showcase, /-7 155 80[^>]*dur="4s" repeatCount="indefinite"/u);
assert.doesNotMatch(figureSvg("laeuft", { workGate: "TP", showcase: true, still: true }), /<animate/u);
const warningGesture = figureSvg("blockiert", { gesture: true });
assert.match(warningGesture, /-10 112 95;-50 112 95;-28 112 95;-50 112 95;-10 112 95[^>]*dur="2\.4s" repeatCount="1"/u, "warning waves twice over a visible, bounded interval");
assert.match(warningGesture, /type="rotate" values="0 0 0;360 0 0"[^>]*dur="1s" repeatCount="1"/u, "warning symbol rotates once");
assert.doesNotMatch(figureSvg("blockiert", { still: true, gesture: true }), /<animate/u, "reduced motion stays still");
assert.equal(view({ snapshot: snapshot([structured("TP")]), showRunState: true }).workGate, "TP");
assert.equal(view({ snapshot: snapshot([structured("TP")], { stale: { failedAt: 1 } }), showRunState: true }).workGate, undefined);
assert.equal(FIGURE_TEXT.baut, "(o_o) ⚒");
assert.match(figureSvg("baut", { still: true }), /data-tool="torque-wrench"/u);
assert.doesNotMatch(figureSvg("wartet", { still: true }), /data-tool="torque-wrench"/u);
assert.match(figureSvg("fertig", { still: true }), /data-accessory="finish-flag"/u);
assert.doesNotMatch(figureSvg("fertig", { still: true, gesture: true }), /<animate/u);
assert.doesNotMatch(figureSvg("baut", { still: true }), /data-accessory="finish-flag"/u);
const neutral = figureSvg("bereit", { still: true });
assert.match(neutral, /d="M74 63q7 6 14 0"/u);
assert.match(neutral, /data-arm="folded"/u);
assert.doesNotMatch(neutral, /<rect x="143" y="86"|data-antenna="receiving"/u);
assert.match(figureSvg("bereit"), /data-antenna="receiving"[^>]*>\s*<animate [^>]*repeatCount="indefinite"/u);
assert.doesNotMatch(figureSvg("wartet", { gate: "QA" }), /data-arm="folded"|data-antenna="receiving"/u);
assert.equal(figureSvg("wartet", { still: true, smile: true }), figureSvg("wartet", { still: true }));
// The start sign of a project without AGDF (owner request of 2026-11-12): the pit crew's round sign in a
// raised hand, only for a ready figure; its sway is idle motion, so the still pose keeps the sign and drops
// the motion. It never stands beside the tablet, a clipboard or the showpiece plan.
{
  const sign = figureSvg("bereit", { invite: true, smile: true });
  assert.match(sign, /data-accessory="start-sign"[\s\S]*>START<\/text>/u);
  assert.match(sign, /<g transform="rotate\(-30 112 95\)"><animateTransform[^>]+dur="5s" repeatCount="indefinite"/u, "the raised arm sways");
  const stillSign = figureSvg("bereit", { invite: true, smile: true, still: true });
  assert.match(stillSign, /data-accessory="start-sign"/u);
  assert.doesNotMatch(stillSign, /<animate/u, "the still pose has no motion");
  assert.doesNotMatch(figureSvg("bereit", { smile: true }), /start-sign/u, "not without the invitation");
  for (const mood of ["laeuft", "baut", "wartet", "blockiert", "fertig"]) assert.doesNotMatch(figureSvg(mood, { invite: true }), /start-sign/u, mood + " shows a run state, never the invitation");
  assert.doesNotMatch(figureSvg("bereit", { invite: true, tablet: true }), /overview-tablet/u, "one accessory at a time");
  // A ready figure drafts nothing, so a stray working gate draws no clipboard beside the sign; the
  // About page's showpiece plan keeps the hand for itself.
  assert.doesNotMatch(figureSvg("bereit", { invite: true, workGate: "TP" }), /tp-plan|planning-pen/u);
  assert.doesNotMatch(figureSvg("bereit", { invite: true, workGate: "TP", showcase: true }), /start-sign/u);
}
// The overview tablet: shown on request, still in the still pose, irregular (several cycle lengths) when moving.
assert.match(figureSvg("bereit", { still: true, tablet: true }), /data-accessory="overview-tablet"/u);
assert.doesNotMatch(figureSvg("bereit", { still: true }), /data-accessory="overview-tablet"/u);
assert.doesNotMatch(figureSvg("bereit", { still: true, tablet: true }), /<animate/u);
assert.deepEqual([...new Set(figureSvg("bereit", { tablet: true }).match(/dur="\d+s"/gu))].sort(), ['dur="12s"', 'dur="17s"', 'dur="23s"', 'dur="29s"', 'dur="31s"']);
assert.equal(deriveFigureState(entry({ lifecycle: "completed", completion_confirmed: false })).mood, "bereit");
assert.notEqual(deriveFigureState(entry({ status: "pass", lifecycle: "active" })).mood, "fertig");
assert.equal(deriveFigureState(entry({ lifecycle: "completed", completion_confirmed: true })).mood, "fertig");

const approvalFigure = { mood: "wartet", reason: { key: "waitingApproval", gate: "QA" } };
const buildFigure = { mood: "baut", reason: { key: "building", gate: "CD+Tests" } };
const observe = (previous, figure, { current = true, scope = "project/run-a" } = {}) =>
  observeFigure(previous, { figure, current, scope });
const warning = { mood: "blockiert", reason: { key: "blocked" } };
const firstWarning = observe(null, warning);
assert.equal(firstWarning.gesture, true, "first visible warning plays once");
assert.equal(observe(firstWarning, structuredClone(warning)), firstWarning, "unchanged data does not replay");
assert.equal(observe(firstWarning, warning, { scope: "project/run-b" }).gesture, true, "a different warning run is a new display");
const hiddenWarning = observe(null, warning, { current: false });
assert.equal(hiddenWarning.gesture, false, "unavailable or reduced-motion display stays still");
assert.equal(observe(hiddenWarning, warning).gesture, true, "first current display plays the warning");
const hiddenAgain = observe(firstWarning, warning, { current: false });
assert.equal(observe(hiddenAgain, warning).gesture, false, "return from a temporary hidden state does not replay");
for (const figure of [buildFigure, approvalFigure, { mood: "fertig", reason: { key: "completed" } }]) {
  const first = observe(null, figure);
  assert.equal(first.gesture, true, `${figure.mood} plays on first display`);
  assert.equal(observe(first, structuredClone(figure)), first, `${figure.mood} does not replay on refresh`);
  const hidden = observe(null, figure, { current: false });
  assert.equal(hidden.gesture, false);
  assert.equal(observe(hidden, figure).gesture, true, `${figure.mood} plays on first current display`);
  const stale = observe(first, figure, { current: false });
  assert.equal(observe(stale, figure).gesture, false, `${figure.mood} does not replay on visibility recovery`);
}
const baseline = observe(null, approvalFigure);
assert.equal(baseline.gesture, true, "first approval observation plays the gesture");
assert.equal(baseline.gate, "QA");
const transitioned = observe(baseline, buildFigure);
assert.equal(transitioned.gesture, true);
const finished = observe(transitioned, { mood: "fertig", reason: { key: "completed" } });
assert.equal(finished.gesture, true, "a confirmed completion waves the finish flag once");
assert.equal(observe(finished, { mood: "fertig", reason: { key: "completed" } }), finished, "the same completion does not replay");
assert.match(figureSvg("fertig", { gesture: true }), /repeatCount="1"/u);
assert.equal(observe(transitioned, structuredClone(buildFigure)), transitioned, "same state keeps the image source");
assert.equal(observe(transitioned, { ...buildFigure, reason: { ...buildFigure.reason, decision: "updated" } }).gesture, false, "metadata updates do not replay a gesture");
assert.equal(observe(baseline, { mood: "wartet", reason: { key: "waitingApproval", gate: "UAT" } }).gesture, true, "a different approval is a meaningful transition");
assert.equal(observe(transitioned, approvalFigure, { scope: "project/run-b" }).gesture, true);
const stale = observe(transitioned, buildFigure, { current: false });
assert.equal(stale.gesture, false);
assert.equal(observe(stale, approvalFigure).gesture, false, "recovery seeds the current state");
assert.equal(observe(transitioned, undefined), null);

// Follow-up SCN-008: toasts only for transitions of the same run into or within wartet and blockiert.
const seen = (runId, item) => observedRun({ snapshot: snapshot([{ ...item, id: runId, updatedAt: "2026-10-26T08:01:00Z" }]), sessionStartedAt: Date.parse("2026-10-26T08:00:00Z") });
const working = run();
const waitingSd = run({ missing_approval: "Approval: SD" });
const waitingQa = run({ current_gate: "QA", missing_approval: "Approval: QA" });
const blockedRevise = structured("CR", { status: "blocked", blocking_reason: "qa_revise_required", blocking_text: "Überarbeitung nötig" });
const blockedBlock = structured("CR", { status: "blocked", blocking_reason: "AGDF_SD_DECISIONS_OPEN", blocking_text: "blocked" });
const steps = [];
let observation = null;
for (const [observed, name] of [[seen("a", waitingSd), "baseline"], [seen("a", waitingSd), "equal read"], [seen("a", working), "approved"],
  [seen("a", waitingQa), "waiting"], [seen("a", waitingQa), "equal read"], [{ kind: "unreadable" }, "unreadable"], [seen("a", waitingQa), "same after unreadable"],
  [seen("a", blockedRevise), "blocked"], [seen("a", blockedBlock), "decision changed"], [seen("b", waitingSd), "run switch"],
  [seen("b", structured("CD+Tests")), "building"], [seen("b", run({ lifecycle: "completed" })), "done"], [{ kind: "idle" }, "no run"],
  [seen("b", waitingSd), "baseline after no run"]]) {
  const result = observeNotice(observation, observed);
  observation = result.observation;
  steps.push([name, result.notice?.mood ?? null]);
}
assert.deepEqual(steps, [["baseline", null], ["equal read", null], ["approved", null], ["waiting", "wartet"], ["equal read", null], ["unreadable", null],
  ["same after unreadable", null], ["blocked", "blockiert"], ["decision changed", "blockiert"], ["run switch", null], ["building", null], ["done", null],
  ["no run", null], ["baseline after no run", null]]);
assert.equal(observeNotice(null, seen("a", waitingQa)).notice, null, "the first observation is a baseline");
// Review finding 1: a run whose evaluation failed is shown as blocked in the pane and the status line,
// but raises no toast: the catalog has no notice text for it, so the toast would read the raw key.
const unreadableRun = run({ evaluated: false, evaluation_error: "resource_limit" });
assert.deepEqual(unreadableRun.figure, { mood: "blockiert", reason: { key: "unreadable", reason: "resource_limit" } });
const afterWorking = observeNotice(observeNotice(null, seen("a", working)).observation, seen("a", unreadableRun));
assert.equal(afterWorking.notice, null, "an unreadable run raises no state toast");
for (const key of ["waitingApproval", "waitingDecision", "blocked"]) for (const locale of ["de", "en"]) {
  assert.notEqual(label(labels, locale, `notices.${key}`), `notices.${key}`, `every announced reason has a notice text (${key}, ${locale})`);
}
assert.notEqual(observeNotice(afterWorking.observation, seen("a", blockedRevise)).notice, null, "a block after the unreadable state is announced");
// Review finding 3: one run whose evaluation ran into the read budget stays that run's problem; the
// other runs are shown. A run read while its files changed still keeps the last good view (RV-1).
const slow = snapshotFromRunView(JSON.stringify({ schema_version: "run-view/1", root: "/p", language: "de", store: { status: "ok", reason: null },
  diagnosis: { unreadable: [], counts: { unreadable: 0, readable: 2, by_reason: {} } }, authorizes: false,
  runs: [{ ...entry(), run_id: "fast", figure: deriveFigureState(entry()) },
    { ...entry(), run_id: "slow", evaluated: false, evaluation_error: "timeout", figure: { mood: "blockiert", reason: { key: "unreadable", reason: "timeout" } } }] }), { now: 1 });
assert.deepEqual([slow.status, slow.runs.map(item => [item.id, item.figure.mood])], ["ok", [["fast", "laeuft"], ["slow", "blockiert"]]],
  "a single run's timeout does not discard the view");
assert.equal(slow.retry, true, "a view with a timed-out run is read again at the next check");
assert.equal(snapshotFromRunView(JSON.stringify({ schema_version: "run-view/1", root: "/p", store: { status: "ok", reason: null },
  runs: [{ ...entry(), figure: deriveFigureState(entry()) }] }), { now: 1 }).retry, false);
// Review finding 5 (adapter part): a completed run that evaluates as blocked shows the block and its next step.
const completedBlocked = run({ lifecycle: "completed", status: "blocked", current_gate: "OR", blocking_reason: "AGDF_CLOSEOUT_EVIDENCE_MISSING",
  blocking_text: "Abschluss-Evidenz fehlt", next_step_text: "Die Abschluss-Evidenz erfassen." });
const completedBlockedView = view({ snapshot: snapshot([{ ...completedBlocked, updatedAt: "2026-10-26T08:01:00Z" }]) });
assert.deepEqual([completedBlockedView.mood, completedBlockedView.nextStep], ["blockiert", "Die Abschluss-Evidenz erfassen."]);
assert.equal(view({ snapshot: snapshot([{ ...run({ lifecycle: "completed", next_step_text: "x" }), updatedAt: "2026-10-26T08:01:00Z" }]) }).nextStep, null,
  "a completed run names no next step");
assert.notEqual(observeNotice(observeNotice(null, seen("a", waitingSd)).observation, seen("a", waitingQa)).notice, null, "a new pending gate is announced");
assert.deepEqual(observedRun({ snapshot: { status: "failed", runs: [], unreadable: [], readAt: 1 }, sessionStartedAt: 0 }), { kind: "unreadable" });
assert.deepEqual(observedRun({ snapshot: { status: "unavailable", reason: "control_layout_unsupported", runs: [], unreadable: [], readAt: 1 }, sessionStartedAt: 0 }), { kind: "unreadable" });
assert.deepEqual(observedRun({ snapshot: { ...snapshot([]), unreadable: [{ id: "x", reason: "run_state_invalid" }] }, sessionStartedAt: 0, selection: "x" }), { kind: "unreadable" });
assert.deepEqual(observedRun({ snapshot: null, sessionStartedAt: 0 }), { kind: "idle" });
assert.deepEqual(observedRun({ snapshot: { status: "no_control", root: "/p", runs: [], unreadable: [], readAt: 1 }, sessionStartedAt: 0 }), { kind: "notSetUp" });
assert.deepEqual(["de", "en"].map(locale => statusText({ kind: "notSetUp" }, { labels, locale })), ["AGDF · nicht eingerichtet", "AGDF · not set up"], "told apart from a set-up project with nothing to do");
assert.deepEqual(observeNotice({ runId: "r", signature: "x" }, { kind: "notSetUp" }), { observation: null, notice: null }, "no toast without AGDF");
// A notice concerns the run the status line follows and names no run (owner request of 2026-11-06, T-013).
const notice = (item, locale = "de") => noticeText(seen("r1", item).state, { registry, labels, locale });
assert.equal(notice(waitingSd), "Wartet auf Freigabe: Lösungsdesign");
assert.equal(notice(blockedRevise), "Blockiert: Code-Review – Überarbeitung nötig");
assert.equal(notice(run({ current_gate: "UAT", user_action_required: "yes" })), "Wartet auf Entscheidung: Nutzerabnahme");
assert.equal(notice(waitingQa, "en"), "Waiting for approval: Quality assurance");
assert.equal(notice(blockedBlock, "en"), "Blocked: Code review – blocked");

// Follow-up SCN-013: status-line texts per state and locale.
const status = (observed, locale = "de") => statusText(observed, { labels, locale });
assert.deepEqual([status(seen("a", waitingQa)), status(seen("a", structured("CR"))), status(seen("a", working)), status(seen("a", blockedRevise)),
  status(seen("a", run({ lifecycle: "completed" }))), status({ kind: "idle" }), status({ kind: "unreadable" })],
["AGDF · QA · wartet", "AGDF · CR · baut", "AGDF · SD · läuft", "AGDF · CR · blockiert", "AGDF · fertig", "AGDF · bereit", "AGDF · nicht lesbar"]);
assert.deepEqual([status(seen("a", waitingQa), "en"), status({ kind: "idle" }, "en"), status({ kind: "unreadable" }, "en")], ["AGDF · QA · waiting", "AGDF · idle", "AGDF · unreadable"]);

// Follow-up SCN-018: one brand name in every locale; the command name is unchanged.
for (const [locale, pack] of Object.entries(labels.locales)) {
  assert.equal(pack.title, "PIT", `${locale} title`);
  assert.ok(pack.about.text.includes(locale === "de" ? "Dein KI-Renningenieur" : "Your AI Race Engineer"), `${locale} role`);
  assert.ok(pack.about.text.includes(locale === "de" ? "Freigaben erteilst du im Chat" : "You give approvals in chat"), `${locale} approval owner`);
  for (const key of ["description", "enabled", "disabled", "waiting"]) assert.ok(pack.command[key].includes("PIT"), `${locale} command.${key} names the brand`);
}
assert.ok(!/Begleiter|companion\b/iu.test(JSON.stringify(labels)), "no other brand spelling in the companion's texts");

// Follow-up SCN-011 (logic part): the generated chime is a short 8 kHz, 8-bit mono WAV.
const clip = chimeClip();
const wav = Buffer.from(clip.base64, "base64");
assert.equal(clip.mime, "audio/wav");
assert.equal(chimeClip(), clip, "the chime is generated once");
assert.deepEqual([wav.toString("ascii", 0, 4), wav.toString("ascii", 8, 12), wav.toString("ascii", 12, 16), wav.toString("ascii", 36, 40)], ["RIFF", "WAVE", "fmt ", "data"]);
assert.deepEqual([wav.readUInt16LE(20), wav.readUInt16LE(22), wav.readUInt32LE(24), wav.readUInt16LE(34)], [1, 1, CHIME.rate, 8], "PCM, mono, 8 kHz, 8 bit");
assert.equal(wav.readUInt32LE(40), wav.length - 44);
assert.equal(wav.readUInt32LE(4), wav.length - 8);
assert.ok(Math.abs((wav.length - 44) / CHIME.rate - 0.3) < 0.001, "about 0.3 s");
assert.equal(Buffer.from(wav).toString("base64"), clip.base64, "the module's encoder equals standard base64");
assert.equal(CHIME.gain, 0.35);

// Follow-up SCN-021 (logic part): Claude's language setting chooses the locale only without AGDF
// config: a supported tag or a language name, else the fallback.
for (const [setting, expected] of [["de", "de"], ["de-AT", "de"], ["German", "de"], ["deutsch", "de"], [" Deutsch ", "de"], ["English", "en"], ["en-GB", "en"],
  ["japanese", "en"], ["fr", "en"], ["", "en"], [null, "en"], [42, "en"]]) {
  assert.equal(chatLocale(registry, null, { setting, labels }), expected, `setting ${JSON.stringify(setting)}`);
}
assert.equal(settingLocale(registry, labels, "Klingon"), null);
assert.equal(chatLocale(registry, JSON.stringify({ chat_language: "en" }), { setting: "de", labels }), "en", "an AGDF config wins over the setting");

// SCN-008 (restored, CR finding C1): the companion's chat language, which it hands to `run-view
// --language`, agrees with the status card's Core rule; Core rejects an invalid configuration without
// repairing it, while the display-only companion never gains execution authority from it.
{
  const configRoot = mkdtempSync(join(tmpdir(), "agdf-companion-locale-"));
  try {
    const languageConfig = chat_language => JSON.stringify({ control_layout: "run-folders-v1", artifact_language: "en", chat_language, runtime_language: "en" });
    for (const config of [null, ...["de", "de-AT", "fr", "DE"].map(languageConfig)]) {
      rmSync(join(configRoot, ".agdf"), { recursive: true, force: true });
      if (config !== null) { mkdirSync(join(configRoot, ".agdf", "control"), { recursive: true }); writeFileSync(join(configRoot, ".agdf", "control", "config.json"), config); }
      assert.equal(chatLocale(registry, config), resolveConfiguredChatLanguage(configRoot), `chat language parity for ${config}`);
    }
    for (const [config, field] of [["{", "config"], [JSON.stringify({ control_layout: "run-folders-v1", chat_language: "de" }), "artifact_language"], [languageConfig("not a tag"), "chat_language"]]) {
      const path = join(configRoot, ".agdf", "control", "config.json");
      writeFileSync(path, config);
      assert.throws(() => resolveConfiguredChatLanguage(configRoot), error => error.code === "configuration_invalid"
        && error.facts.dispatch === "not_dispatched" && error.diagnostic.field === field, `invalid config must not silently default: ${config}`);
      assert.equal(readFileSync(path, "utf8"), config, "language lookup never repairs invalid project configuration");
    }
  } finally {
    rmSync(configRoot, { recursive: true, force: true });
  }
}

// SDD-07: persistence location and format.
const configDir = join(tmpdir(), "claude-config");
assert.equal(pluginDataDir({ configDir }).replaceAll("\\", "/"), claudePluginDataRoot({ claudeConfigDir: configDir }).replaceAll("\\", "/"));
assert.equal(pluginDataDir({ userProfile: "C:/Users/a" }), "C:/Users/a/.claude/plugins/data/agdf-agdf");
assert.equal(pluginDataDir({ home: "/home/a" }), "/home/a/.claude/plugins/data/agdf-agdf");
assert.equal(pluginDataDir({}), null);
assert.equal(STATE_FILE, "companion-state.json");
assert.deepEqual(parseCompanionState(serializeCompanionState({ enabled: true, still: false, notice: false, sound: true, selections: { "/p": "run-1" } })),
  { enabled: true, still: false, notice: false, sound: true, selections: { "/p": "run-1" } });
// Follow-up SCN-011: a state file of the first companion version reads with toasts on and sound off.
assert.deepEqual(parseCompanionState("{\"schema_version\":1,\"enabled\":true,\"still\":true,\"selections\":{\"/p\":\"run-1\"}}"),
  { enabled: true, still: true, notice: true, sound: false, selections: { "/p": "run-1" } });
assert.deepEqual(parseCompanionState("{\"schema_version\":1,\"notice\":\"no\",\"sound\":1}"), { enabled: false, still: false, notice: true, sound: false, selections: {} });
for (const invalid of ["", "[]", "{\"schema_version\":2,\"enabled\":true}", "{\"schema_version\":1,\"enabled\":\"yes\",\"selections\":{\"/p\":\"../x\"}}"]) {
  const parsedState = parseCompanionState(invalid);
  assert.deepEqual(parsedState, { enabled: false, still: false, notice: true, sound: false, selections: {} }, `invalid state ${invalid}`);
  // CR-F03: the defaults must accept a selection; a frozen object would silently drop it.
  parsedState.selections["/p"] = "run-1";
  assert.equal(parsedState.selections["/p"], "run-1", `defaults for ${invalid} are mutable`);
}

// Chat-run navigation SCN-001 (run agdf-companion-chat-run-navigation-20261028-01): a run counts as named
// only as a whole token; the last one named wins; a long text is read from its end.
{
  const ids = ["run-a", "run-b", "run-a-extra"];
  assert.equal(namedRun("work on run-a now", ids), "run-a");
  assert.equal(namedRun("run-a then run-b", ids), "run-b");
  assert.equal(namedRun("run-b then run-a", ids), "run-a");
  assert.equal(namedRun("run-a-extra is next", ids), "run-a-extra", "the longer id wins its own token");
  assert.equal(namedRun("run-a-extra is next", ["run-a"]), null, "an id inside a longer id does not count");
  assert.equal(namedRun("xrun-a and run-ab", ["run-a"]), null);
  assert.equal(namedRun("Weiter mit run-a.", ["run-a"]), "run-a", "a sentence may end with a run id");
  assert.equal(namedRun("see run-a.md", ["run-a"]), null, "a dot followed by an id character continues the token");
  assert.equal(namedRun("Ausgewählter Run · `run-b` and .agdf/control/runs/run-a/RUN_STATE.md", ["run-a", "run-b"]), "run-a");
  assert.equal(namedRun("run_a run.a", ["run"]), null, "underscore and dot belong to ids");
  for (const text of [42, null, undefined, "", "nothing here"]) assert.equal(namedRun(text, ids), null, String(text));
  assert.equal(namedRun(`run-a ${"x ".repeat(40_000)}`, ids), null, "a mention beyond the scanned end is not read");
  assert.equal(namedRun(`run-a ${"x ".repeat(40_000)} run-b`, ids), "run-b");
  // Code Review CR-F08: a window that starts inside a longer id does not turn its tail into a mention.
  const cut = `pre-run-a ${"x".repeat(65_536 - 6)}`;
  assert.equal(cut.length - 65_536, 4, "the window starts at run-a");
  assert.equal(namedRun(cut, ["run-a"]), null);
  assert.equal(namedRun(`pre run-a ${"x".repeat(65_536 - 6)}`, ["run-a"]), "run-a");
}

// Chat-run navigation SCN-004: the chat's run is the later of the mention and the newest change in the
// session; browsing shows the remembered selection; without a mention the rule is unchanged.
{
  const start = Date.parse("2026-10-28T08:00:00.000Z");
  const at = iso => Date.parse(iso);
  const runs = [
    run({ run_id: "named", last_activity: "2026-10-28T07:00:00.000Z" }),
    run({ run_id: "changed", last_activity: "2026-10-28T08:05:00.000Z" }),
    run({ run_id: "picked", last_activity: "2026-10-28T07:30:00.000Z" }),
    run({ run_id: "done", lifecycle: "completed", last_activity: "2026-10-28T07:10:00.000Z" }),
  ];
  const pick = (input) => { const result = assignRun({ runs, sessionStartedAt: start, ...input }); return [result.run?.id ?? null, result.origin, result.chatRunId]; };
  assert.deepEqual(pick({ mention: { runId: "named", at: at("2026-10-28T08:10:00Z") } }), ["named", "named", "named"], "a later mention wins");
  assert.deepEqual(pick({ mention: { runId: "named", at: at("2026-10-28T08:01:00Z") } }), ["changed", "session", "changed"], "a later change wins");
  assert.deepEqual(pick({ mention: { runId: "named", at: at("2026-10-28T08:05:00Z") } }), ["named", "named", "named"], "a mention at the same time wins");
  assert.deepEqual(pick({ mention: { runId: "done", at: at("2026-10-28T08:10:00Z") } }), ["changed", "session", "changed"], "a completed run is never named");
  assert.deepEqual(pick({ selection: "picked" }), ["changed", "session", "changed"], "without browsing the chat's run beats the selection");
  assert.deepEqual(pick({ selection: "picked", isBrowsing: true }), ["picked", "selected", "changed"], "browsing shows the selection");
  assert.deepEqual(pick({ selection: "gone", isBrowsing: true }), ["changed", "session", "changed"], "browsing without a valid selection keeps the chat's run");
  const quiet = runs.filter(item => item.id !== "changed");
  assert.deepEqual([assignRun({ runs: quiet, sessionStartedAt: start, selection: "picked" }).origin, assignRun({ runs: quiet, sessionStartedAt: start, selection: "picked" }).chatRunId], ["selected", null], "no chat run: the selection as today");
  assert.deepEqual(assignRun({ runs: quiet, sessionStartedAt: start, mention: { runId: "named", at: start }, selection: "picked", isBrowsing: true }).chatRunId, "named");
}

// Companion core SDD-007; run run-71aa7dbb (SD SDD-004 to SDD-007): the companion keeps a cursor over
// the run view's events and falls back to the event time after a rotation; it parses no journal line
// and compares no roots itself (Core's single reader does both; companion-journal-contract-test.js).
{
  const { EVENT_KINDS, TOAST_KINDS, eventText, historyEvents, latestReview, shortRunId, unseenEvents } = await companion("events.mjs");
  const coreEvents = await import(pathToFileURL(join(repoRoot, "packages", "core", "lib", "companion", "events.js")).href);
  assert.deepEqual([EVENT_KINDS, TOAST_KINDS], [coreEvents.EVENT_KINDS, coreEvents.TOAST_KINDS], "the companion reads the kinds Core writes");
  // CR finding CIR-04: every companion mirror of a Core value is pinned to its owner.
  const mirror = await companion("events.mjs");
  const coreJournal = await import(pathToFileURL(join(repoRoot, "packages", "core", "lib", "companion", "journal.js")).href);
  assert.deepEqual([mirror.JOURNAL_FILE, mirror.journalDirectory("D")],
    [coreJournal.JOURNAL_FILE, `D/${coreJournal.JOURNAL_DIRECTORY}`], "the companion watches the file Core writes");
  // SCN-002: the journal parser, the root normalization and the read bound are gone from the template.
  for (const name of ["parseJournal", "EVENT_SCHEMA", "normalizeRoot", "sameRoot", "JOURNAL_READ_LIMIT", "JOURNAL_ROTATED_FILE"]) {
    assert.equal(name in mirror, false, `events.mjs no longer exports ${name}`);
  }
  const coreFigure = await import(pathToFileURL(join(repoRoot, "packages", "core", "lib", "companion", "figure-state.js")).href);
  const coreIdentity = await import(pathToFileURL(join(repoRoot, "packages", "core", "lib", "control-state", "run-identity.js")).href);
  const coreOperations = await import(pathToFileURL(join(repoRoot, "packages", "core", "lib", "control-state", "run-operations.js")).href);
  assert.deepEqual(BUILD_GATES, coreFigure.BUILD_GATES, "the gate bar's build phase is Core's building phase");
  assert.deepEqual(coreIdentity.RUN_MODES.filter(isStructured), coreFigure.STRUCTURED_MODES, "structured routes as Core names them");
  assert.deepEqual(coreFigure.ENDED_LIFECYCLES, coreOperations.ENDED_LIFECYCLES, "the figure's ended lifecycles are the run lifecycle owner's");
  const catalog = await import(pathToFileURL(join(repoRoot, "packages", "core", "lib", "interaction-catalog.js")).href);
  const classification = await import(pathToFileURL(join(repoRoot, "packages", "core", "lib", "control-inspect", "run-classification.js")).href);
  const runView = await import(pathToFileURL(join(repoRoot, "packages", "core", "lib", "companion", "run-view.js")).href);
  assert.deepEqual([...catalog.COMPANION_UNREADABLE_REASONS].sort(),
    [...new Set([...runView.DIAGNOSIS_REASONS, ...classification.BOUNDED_READ_CODES, ...READ_FAILURE_REASONS])].sort(),
    "the catalog has a text for every reason the run view, the bounded read and the companion produce");
  // The run view's events of this root, as Core's reader returns them (journal order, ISO times).
  const ev = (id, at, fields = {}) => ({ id, at, run_id: "r1", gate: "SD", kind: "approval_requested", reason: null, ...fields });
  const events = [ev("a", "2026-11-05T10:00:00.000Z"), ev("b", "2026-11-05T10:00:01.000Z"), ev("c", "2026-11-05T10:00:02.000Z")];
  assert.deepEqual(unseenEvents(events, { cursor: null }), { fresh: [], cursor: { id: "c", at: "2026-11-05T10:00:02.000Z" } }, "a first read is a baseline");
  assert.deepEqual(unseenEvents(events, { cursor: { id: "a", at: "x" } }).fresh.map(item => item.id), ["b", "c"], "the events after the cursor");
  assert.deepEqual(unseenEvents(events, { cursor: { id: "gone", at: "2026-11-05T10:00:00.500Z" } }).fresh.map(item => item.id), ["b", "c"], "a rotated cursor falls back to time");
  assert.deepEqual(unseenEvents([ev("n", null)], { cursor: { id: "gone", at: "2026" } }).fresh, [], "an event without a time is not fresh by time");
  assert.deepEqual(unseenEvents([], { cursor: { id: null, at: "t" } }), { fresh: [], cursor: { id: null, at: "t" } });
  // CR finding CR-03: a view read before the cursor's event (an overlapping read applied later) never
  // moves the cursor back, so the next read announces nothing twice.
  const ahead = { id: "z", at: "2026-11-05T10:00:05.000Z" };
  assert.deepEqual(unseenEvents(events, { cursor: ahead }), { fresh: [], cursor: ahead }, "an older view keeps the cursor");
  assert.deepEqual(unseenEvents([...events, ev("z", ahead.at), ev("y", "2026-11-05T10:00:06.000Z")], { cursor: ahead }).fresh.map(item => item.id), ["y"]);
  // SCN-010, SCN-011 (SDD-006): a history view lists durable facts only once confirmed and keeps a
  // still-uncertain outcome beyond the newest lines until its run recorded a later operation.
  const run1 = fields => ({ id: "r1", lifecycle: "active", path: [{ gate: "UR", status: "fulfilled" }, { gate: "PRD", status: "current" }], updatedAt: "2026-11-05T09:00:00.000Z", ...fields });
  const newestFirst = [ev("p", "2026-11-05T10:00:09.000Z", { kind: "approval_recorded", gate: "PRD" }), ev("q", "2026-11-05T10:00:08.000Z", { kind: "approval_recorded", gate: "UR" }),
    ev("k", "2026-11-05T10:00:07.000Z", { kind: "run_completed", gate: "OR" }),
    ...[6, 5, 4, 3, 2].map(second => ev(`d${second}`, `2026-11-05T10:00:0${second}.000Z`, { kind: "document_recorded" })),
    ev("u", "2026-11-05T10:00:01.000Z", { kind: "effect_unknown", reason: "dispatch_timeout" })];
  assert.deepEqual(historyEvents(newestFirst, [run1()]).map(item => item.id), ["q", "d6", "d5", "d4", "u"],
    "unconfirmed approval and completion are left out; the uncertain outcome keeps its place beyond the newest");
  assert.deepEqual(historyEvents(newestFirst, [run1({ updatedAt: "2026-11-05T10:00:05.000Z", lifecycle: "completed" })]).map(item => item.id),
    ["q", "k", "d6", "d5", "d4"], "after a later operation the outcome is ordinary history; a completed run confirms its completion");
  assert.deepEqual(historyEvents(newestFirst, []).map(item => item.id), ["d6", "d5", "d4", "d3", "u"], "a run detail without a path confirms no approval");
  assert.deepEqual(historyEvents(newestFirst.slice(0, 2), [run1()], { limit: 1 }).map(item => item.id), ["q"]);
  // SCN-009 (SDD-007): the time text of both companions.
  const { eventTimeText } = await companion("view.mjs");
  const now = new Date(2026, 10, 27, 12, 0).getTime();
  const local = (...parts) => new Date(...parts).toISOString();
  assert.deepEqual([
    eventTimeText(local(2026, 10, 27, 14, 5), { locale: "de", now }), eventTimeText(local(2026, 10, 26, 14, 5), { locale: "de", now }),
    eventTimeText(local(2025, 10, 26, 14, 5), { locale: "de", now }), eventTimeText(local(2026, 10, 26, 14, 5), { locale: "en", now }),
    eventTimeText(local(2026, 10, 27, 14, 5), { locale: "en", now }), eventTimeText("not a time", { locale: "de", now }), eventTimeText(null, { now }),
  ], ["14:05", "26.11. 14:05", "26.11.2025 14:05", "2026-11-26 14:05", "14:05", "", ""]);
  const tEn = (path, params) => label(labels, "en", path, params);
  // Owner request of 2026-11-06 (T-013): the shown run's events name no run; another run follows the
  // event text by its objective, else by its short id, so a cut line keeps the event.
  assert.equal(eventText(ev("a", "t", { kind: "write_rejected", reason: "stale_revision" }), tEn), "Call rejected (stale_revision) · r1");
  assert.equal(eventText(ev("a", "t"), tEn, { gateTitle: () => "Solution design", shownRunId: "r1" }), "Approval requested for Solution design",
    "the shown run's event names no run");
  assert.equal(eventText(ev("a", "t"), tEn, { gateTitle: () => "Solution design", shownRunId: "r2", runs: [{ id: "r1", objective: "Ship the export" }] }),
    "Approval requested for Solution design · Ship the export", "another run is named by its objective");
  assert.equal(eventText(ev("a", "t", { run_id: "run-4ee7b956-7ccc-4da0-97df-1f9415a483e0" }), tEn, { shownRunId: "r1" }), "Approval requested for SD · run-4ee7b956",
    "a generated id without an objective is shortened");
  assert.deepEqual(["run-4ee7b956-7ccc-4da0-97df-1f9415a483e0", "fixture-a", "run-4ee7b956"].map(shortRunId), ["run-4ee7b956", "fixture-a", "run-4ee7b956"]);
  const review = latestReview([ev("a", "t", { kind: "material_staged", review: [{ slot: "SD", digest: `sha256:${"f".repeat(64)}`, bytes: 9, preview: "x", truncated: true, source_match: "guess" }] })], tEn);
  assert.deepEqual(review, { summary: "SD: 9 bytes, sha256:ffffffff…", match: "facts unavailable", preview: "x", truncated: "preview truncated" }, "an unknown match is unavailable");
  assert.equal(latestReview([ev("a", "t")], tEn), null);
  for (const kind of EVENT_KINDS) for (const locale of ["de", "en"]) assert.notEqual(label(labels, locale, `events.${kind}`), `events.${kind}`, `${locale} text for ${kind}`);
  // The view lists the events with their time, the newest review and the unavailable hint.
  const eventDay = Date.parse("2026-11-05T10:30:00.000Z");
  const shown = view({ snapshot: snapshot([run({ last_activity: "2026-10-26T08:01:00Z", drift: [{ document: "SD", path: "p", recorded_digest: `sha256:${"1".repeat(64)}`, current_digest: null }] })]),
    events: [ev("b", "2026-11-05T10:00:01.000Z", { kind: "effect_unknown", run_id: "r" }), ev("c", "2026-11-05T10:00:00.000Z", { kind: "write_rejected", reason: "stale_revision" })],
    eventsAvailable: false, now: eventDay });
  assert.deepEqual(shown.events.map(line => line.slice(6)), ["Wirkung unbekannt – Vorgangsstatus prüfen", "Aufruf abgelehnt (stale_revision) · r1"],
    "the shown run's event names no run; another run's event names it after the text");
  const pair = view({ snapshot: snapshot([run({ run_id: "a", objective: "First run" }), run({ run_id: "b", objective: "Second run" })]),
    events: [ev("d", "2026-11-05T10:00:02.000Z", { run_id: "b" }), ev("e", "2026-11-05T10:00:01.000Z", { run_id: "a" })], now: eventDay });
  // AC-005: an event of an earlier day carries its date in the pane (German day and month).
  const dated = view({ snapshot: snapshot([run()]), events: [ev("f", new Date(2026, 10, 4, 9, 15).toISOString())], now: new Date(2026, 10, 5, 12, 0).getTime() });
  assert.equal(dated.events[0], "04.11. 09:15 Freigabe angefragt für Lösungsdesign · r1", "an earlier day is dated");
  assert.deepEqual([pair.runId, pair.events.map(line => line.slice(6))], ["a", ["Freigabe angefragt für Lösungsdesign · Second run", "Freigabe angefragt für Lösungsdesign"]],
    "an event of another open run names it by its objective");
  assert.equal(shown.eventsHint, "Ereignisse nicht verfügbar; der Run-Status wird weiter gelesen.");
  assert.deepEqual(shown.drift, ["SD wurde nach der Erfassung geändert (erfasst sha256:11111111…, jetzt –). Aus der aktuellen Datei neu erfassen oder die Datei wiederherstellen."]);
  assert.ok(terminalText(shown, { labels, locale: "de" }).includes("Ereignisse:\n"));

  // CR finding B10: the terminal text shows the start of the preview beneath the material line.
  const previewed = view({ snapshot: snapshot([run({ last_activity: "2026-10-26T08:01:00Z" })]),
    events: [ev("p", "2026-11-05T10:00:03.000Z", { kind: "material_staged", review: [{ slot: "UR", digest: `sha256:${"a".repeat(64)}`, bytes: 30,
      preview: "# UR\nLine two\nLine three\nLine four", truncated: false, source_match: "not_determinable" }] })] });
  const terminal = terminalText(previewed, { labels, locale: "en" });
  assert.ok(terminal.includes("\n  # UR\n  Line two\n  Line three\n"), terminal);
  assert.ok(!terminal.includes("Line four"), "the terminal shows a bounded start of the preview");

  // CR findings B4 and B7: durable facts need the run view's confirmation; an uncertain outcome stands
  // until its run recorded a later operation.
  const { isConfirmed, isStillUncertain } = await companion("events.mjs");
  const runs = [{ id: "r1", lifecycle: "active", updatedAt: "2026-11-05T10:00:05.000Z", path: [{ gate: "UR", status: "fulfilled" }, { gate: "PRD", status: "open" }] },
    { id: "r2", lifecycle: "completed", updatedAt: "2026-11-05T09:00:00.000Z", path: [] }];
  assert.deepEqual([
    isConfirmed(ev("a", "t", { kind: "approval_recorded", gate: "UR" }), runs),
    isConfirmed(ev("a", "t", { kind: "approval_recorded", gate: "PRD" }), runs),
    isConfirmed(ev("a", "t", { kind: "run_completed", run_id: "r2" }), runs),
    isConfirmed(ev("a", "t", { kind: "run_completed" }), runs),
    isConfirmed(ev("a", "t", { kind: "approval_recorded", run_id: "gone" }), runs),
    isConfirmed(ev("a", "t", { kind: "write_rejected" }), []),
  ], [true, false, true, false, false, true]);
  assert.deepEqual([
    isStillUncertain(ev("a", "2026-11-05T10:00:06.000Z", { kind: "effect_unknown" }), runs),
    isStillUncertain(ev("a", "2026-11-05T10:00:04.000Z", { kind: "effect_unknown" }), runs),
    isStillUncertain(ev("a", "2026-11-05T10:00:04.000Z", { kind: "recovery_required", run_id: "gone" }), runs),
    isStillUncertain(ev("a", "2026-11-05T10:00:06.000Z", { kind: "write_rejected" }), runs),
  ], [true, false, true, false]);
}

console.log("Claude companion logic tests passed");

// Run run-482c2f2b: while a revised version of an approved document waits for its decision, the pane named
// the ordinary step of the previous version. The decision is the newest event of the run for its current
// revision; any newer event of the run and any newer revision return to the ordinary state.
{
  const start = Date.parse("2026-10-26T08:00:00Z"), other = "11111111-2222-4333-8444-555555555555";
  const building = (overrides = {}) => { const value = { ...entry({ current_gate: "CD+Tests", mode: "structured_slice", last_activity: "2026-10-26T08:05:00.000Z",
    path: path("QA", { done: 4 }).map(row => row.gate === "QA" ? { ...row, status: "open" } : row), next_step: "Implement the TP.", next_step_text: "Den TP umsetzen.", ...overrides }) };
    return { ...value, figure: deriveFigureState(value) }; };
  let count = 0;
  const event = (fields = {}) => ({ id: `e${count += 1}`, at: "2026-10-26T08:06:00.000Z", run_id: "r", kind: "approval_requested", source_revision: true,
    revision_id: revision, document_version: 2, gate: "SD", reason: null, ...fields });
  const read = (items, runs = [building()], state = "available") => snapshotFromRunView(JSON.stringify({ schema_version: "run-view/1", root: "/fixture", language: "de",
    store: { status: "ok", reason: null }, runs, diagnosis: { unreadable: [] }, authorizes: false, ...(items ? { events: { state, items } } : {}) }), { now: Date.parse("2026-10-26T08:10:00Z") });
  const shown = (snapshot, input = {}, locale = "de") => view({ snapshot, ...input }, locale);
  const line = snapshot => statusText(observedRun({ snapshot, sessionStartedAt: start }), { labels, locale: "de" });
  const requested = read([event()]);
  const working = [{ target_id: "/fixture", run_id: "r", revision_id: revision, gate: "CD+Tests", expires_at: 2000 }];

  for (const showRunState of [true, false]) for (const activity of [[], working]) {
    const waiting = shown(requested, { showRunState, activity });
    assert.deepEqual([waiting.mood, waiting.stateLabel, waiting.resting, waiting.nextStep], ["wartet", "Ich warte auf deine Freigabe", false, null]);
    assert.deepEqual(waiting.turn, { tone: "you", who: "Du bist dran", what: "Überarbeitete Fassung zur Freigabe vorgelegt · Lösungsdesign (SD) · Fassung 2",
      how: "Im Chat mit „Approval: SD“", gate: "SD" }, "a running turn keeps the decision in sight");
    assert.ok(!JSON.stringify(waiting).includes("Den TP umsetzen."), "the step on the previous version is not offered");
  }
  assert.deepEqual(shown(requested, { showRunState: true }).figure, { mood: "wartet", reason: { key: "waitingApproval", gate: "SD" } });
  const lines = terminalText(shown(requested), { labels, locale: "de" }).split("\n");
  assert.ok(lines.includes("Du bist dran: Überarbeitete Fassung zur Freigabe vorgelegt · Lösungsdesign (SD) · Fassung 2 · Im Chat mit „Approval: SD“"), lines.join("\n"));
  assert.ok(!lines.some(text => text.startsWith("Nächster Schritt:")));
  const english = shown(requested, {}, "en");
  assert.deepEqual([english.stateLabel, english.turn.who, english.turn.what, english.turn.how],
    ["I’m waiting for your approval", "Your turn", "Revised Solution design (SD) awaiting approval · Version 2", "In the chat with “Approval: SD”"]);
  assert.equal(line(requested), "AGDF · SD · wartet", "the status line agrees with the pane");
  for (const gate of ["UR", "PRD", "TP"]) assert.equal(shown(read([event({ gate })])).turn.how, `Im Chat mit „Approval: ${gate}“`);
  // It also comes before a block of the previous version and before the approval of a later document.
  const blocked = building({ status: "blocked", blocking_reason: "AGDF_DESIGN_GAP", blocking_text: "Lücke im SD" });
  assert.equal(shown(read([event()], [blocked])).turn.tone, "you");
  const laterApproval = building({ current_gate: "TP", missing_approval: "Approval: TP", user_action_required: "yes" });
  assert.equal(shown(read([event()], [laterApproval])).turn.how, "Im Chat mit „Approval: SD“");
  // An event of another run changes nothing, whether it came before or after.
  assert.equal(shown(read([event({ run_id: "s", kind: "approval_recorded" }), event(), event({ run_id: "s", kind: "document_recorded" })])).turn.tone, "you");

  // Every way out: the ordinary view, exactly as without events.
  const ordinary = shown(read(null)), ordinaryLine = line(read(null));
  assert.deepEqual([ordinary.turn.tone, ordinary.nextStep, ordinaryLine], ["next", "Den TP umsetzen.", "AGDF · CD+Tests · baut"]);
  const ended = {
    "the revised version was approved": [event(), event({ kind: "approval_recorded" })],
    "the reply was refused": [event(), event({ kind: "write_rejected", source_revision: undefined, revision_id: undefined, reason: "invalid_response" })],
    "a further change was prepared": [event(), event({ kind: "revision_review_required" })],
    "an ordinary approval was requested later": [event(), event({ source_revision: undefined, revision_id: undefined, gate: "TP" })],
    "the run has a newer revision": [event({ revision_id: other })],
    "the event names no revision": [event({ revision_id: undefined })],
    "the event names no document": [event({ gate: null })],
    "only another run waits": [event({ run_id: "s" })],
    "there was no event": [],
  };
  for (const [reason, items] of Object.entries(ended)) {
    assert.deepEqual(shown(read(items)), ordinary, reason);
    assert.equal(line(read(items)), ordinaryLine, reason);
  }
  assert.deepEqual(shown(read([event()], undefined, "unavailable")), ordinary, "without a readable history nothing changes");
  assert.equal(shown(read([event(), event({ kind: "approval_recorded" })]), { activity: working }).turn.tone, "claude", "work shows again after the decision");
  // A run that is over or could not be evaluated asks for no decision.
  for (const overrides of [{ lifecycle: "completed", completion_confirmed: true }, { evaluated: false }]) {
    assert.deepEqual(read([event()], [building(overrides)]).runs, read([], [building(overrides)]).runs);
  }
}
console.log("Waiting revision view tests passed");

// Owner finding of 2026-11-16: the pane said "all runs done" while the chat drafted a new UR. A planned
// UR is no run yet; the pane shows it like a run at the UR gate when it shows no run.
{
  const start = Date.parse("2026-10-26T08:00:00Z"), inSession = "2026-10-26T08:05:00.000Z", before = "2026-10-26T07:00:00.000Z";
  const plan = (overrides = {}) => companionPlan({ plan_id: "plan-3aa47292-2068-4a16-9060-71be297df087", title: "Vorhandene Unterlagen als Vorbereitung",
    coverage: "draft", goal: "Wer Unterlagen hat, kann sie VOICE geben.", last_change: inSession, ...overrides });
  const done = run({ run_id: "done", lifecycle: "completed", status: "pass", current_gate: "OR", last_activity: before });
  const openOld = run({ run_id: "open-old", last_activity: before });
  const planned = (plans, runs = [done], extra = {}) => view({ snapshot: snapshot(runs, { planned: plans }), ...extra });

  // Which planned UR is shown: the newest, when it changed in this session or no run is open.
  assert.equal(pickPlan([], { sessionStartedAt: start, hasOpenRuns: false }), null);
  assert.equal(pickPlan(undefined, { sessionStartedAt: start, hasOpenRuns: false }), null);
  const older = plan({ plan_id: "plan-old", last_change: before }), newer = plan({ plan_id: "plan-new" });
  assert.deepEqual([pickPlan([older, newer], { sessionStartedAt: start, hasOpenRuns: true }).plan.id, pickPlan([older, newer], { sessionStartedAt: start, hasOpenRuns: true }).count], ["plan-new", 2]);
  assert.equal(pickPlan([older], { sessionStartedAt: start, hasOpenRuns: true }), null, "an older planned UR leaves the pane to the open runs");
  assert.equal(pickPlan([older], { sessionStartedAt: start, hasOpenRuns: false }).plan.id, "plan-old", "with no open run it is shown all the same");

  // A draft: the pane names the planned UR and says what is up next, never "all runs done".
  const resting = planned([plan()]);
  assert.deepEqual([resting.message, resting.allDone, resting.idle, resting.runId], [undefined, undefined, undefined, undefined]);
  assert.deepEqual([resting.mood, resting.stateLabel, resting.resting, resting.name, resting.route, resting.goal, resting.gateBar, resting.planId, resting.note],
    ["laeuft", "UR-Entwurf steht an", true, "Vorhandene Unterlagen als Vorbereitung", "UR-Planung · noch kein Run", "Wer Unterlagen hat, kann sie VOICE geben.", "●UR-Planung",
      "plan-3aa47292-2068-4a16-9060-71be297df087", "Abgeschlossene Runs: 1"]);
  assert.deepEqual(resting.turn, { tone: "next", who: "Als Nächstes", what: "Entwurf: Nutzeranforderungen (UR)", how: "Sag mir im Chat, wenn ich weitermachen soll.", gate: "UR" });
  assert.deepEqual(resting.info, [{ label: "Wozu dieses Gate da ist", text: registry.locales.de.gateRationale.UR }]);
  // SCN-010 (AC-008): Claude writes the draft only for a confirmed planned-UR dispatch of exactly this entry.
  const drafting = (planId = "plan-3aa47292-2068-4a16-9060-71be297df087") => [{ target_id: "/fixture", plan_id: planId, gate: "UR", expires_at: 2000 }];
  assert.equal(planned([plan()], [done], { isTurnActive: true }).resting, true, "a main-loop turn alone no longer shows drafting");
  assert.equal(planned([plan()], [done], { activity: drafting("plan-other") }).resting, true, "a dispatch for another entry shows no drafting");
  assert.equal(planned([plan()], [done], { activity: [{ ...drafting()[0], target_id: "/elsewhere" }] }).resting, true, "another project shows no drafting");
  assert.equal(view({ snapshot: snapshot([done], { planned: [plan()], stale: { failedAt: 900 } }), activity: drafting() }).resting, true,
    "a stale snapshot shows no drafting");
  assert.equal(planned([plan()], [done], { activity: [{ ...drafting()[0], expires_at: 1000 }] }).resting, true, "expired drafting ends");
  const writing = planned([plan()], [done], { activity: drafting(), showRunState: true });
  assert.deepEqual([writing.stateLabel, writing.resting, writing.workGate, writing.figure], ["schreibt am UR-Entwurf", false, "UR", { mood: "laeuft", reason: { key: "working", gate: "UR" } }]);
  assert.deepEqual(writing.turn, { tone: "claude", who: "Einen Augenblick", what: "Ich bereite einen Entwurf für dich vor: Nutzeranforderungen (UR)", how: null, gate: "UR" });
  // Ready for its handover, or in need of clarification: nothing is written, the next move is named.
  const ready = planned([plan({ coverage: "ready" })], [done], { activity: drafting() });
  assert.deepEqual([ready.stateLabel, ready.resting, ready.turn.what, ready.turn.how], ["UR bereit zur Übergabe", true, "Übergabe in einen Run", "Sag mir im Chat, wenn ich die UR übergeben soll."]);
  for (const [coverage, text] of [["recovery_required", "Wiederherstellung erforderlich"], ["unconfirmed", "Zuordnung ungeklärt"], ["unavailable", "Quelle nicht verfügbar"]]) {
    const unclear = planned([plan({ coverage })]);
    assert.deepEqual([unclear.stateLabel, unclear.turn.what, unclear.turn.how], ["UR-Planung braucht Klärung", text, "Sag mir im Chat, wenn ich das klären soll."]);
  }
  // English, an untitled plan, a goal that repeats the title, and several planned URs.
  const english = view({ snapshot: snapshot([done], { planned: [plan({ title: "", goal: "" }), older] }) }, "en");
  assert.deepEqual([english.stateLabel, english.name, english.route, english.goal, english.note, english.turn.what],
    ["UR draft is next", "Untitled UR", "UR planning · no run yet", "", "Completed runs: 1 · More URs in planning: 1", "Draft: User requirements (UR)"]);
  // CR finding of 2026-11-16: Core names a placeholder entry by its plan id; the id is not said twice.
  const placeholder = planned([plan({ title: "plan-3aa47292-2068-4a16-9060-71be297df087", coverage: "unavailable" })]);
  assert.deepEqual([placeholder.name, placeholder.planId], ["UR ohne Titel", "plan-3aa47292-2068-4a16-9060-71be297df087"]);
  assert.equal(planned([plan({ goal: "Vorhandene Unterlagen als Vorbereitung" })]).goal, "", "a goal that repeats the title is not said twice");
  // A run that is shown keeps the pane; with open runs but none assigned, an older planned UR stays out.
  assert.equal(view({ snapshot: snapshot([run({ last_activity: inSession })], { planned: [plan()] }) }).planId, undefined, "a shown run keeps the pane");
  assert.equal(planned([older], [openOld]).message, "Kein Run zugeordnet");
  const beside = planned([plan()], [openOld]);
  assert.deepEqual([beside.planId, beside.openRuns.map(item => item.id), beside.openCount, beside.note], ["plan-3aa47292-2068-4a16-9060-71be297df087", ["open-old"], "1 offene Runs", null],
    "a planned UR of this session is shown, and the open runs stay listed");
  // Without planned URs nothing changes; a snapshot without the field reads like an empty list.
  assert.equal(planned([]).message, "Alle Runs im Ziel. 🏁");
  assert.equal(view({ snapshot: snapshot([done]) }).message, "Alle Runs im Ziel. 🏁");
  // The terminal and the status line say the same.
  const lines = terminalText(resting, { labels, locale: "de" }).split("\n");
  assert.deepEqual(lines.slice(1, 5), ["(o_o) … UR-Entwurf steht an", "Vorhandene Unterlagen als Vorbereitung · UR-Planung · noch kein Run", "Ziel: Wer Unterlagen hat, kann sie VOICE geben.",
    "Als Nächstes: Entwurf: Nutzeranforderungen (UR) · Sag mir im Chat, wenn ich weitermachen soll."]);
  assert.ok(lines.includes("Abgeschlossene Runs: 1") && lines.includes("plan-3aa47292-2068-4a16-9060-71be297df087"), "the note and the planning id stand at the end");
  const seen = plans => observedRun({ snapshot: snapshot([done], { planned: plans }), sessionStartedAt: start });
  assert.deepEqual([seen([plan()]), seen([])], [{ kind: "planned" }, { kind: "idle" }]);
  assert.deepEqual(["de", "en"].map(locale => statusText({ kind: "planned" }, { labels, locale })), ["AGDF · UR-Planung", "AGDF · UR planning"]);
  assert.deepEqual(observeNotice({ runId: "r", signature: "x" }, { kind: "planned" }), { observation: null, notice: null }, "a planned UR raises no toast");
  // The run view's planning list becomes the snapshot's; malformed entries are left out.
  const read = snapshotFromRunView(JSON.stringify({ schema_version: "run-view/1", root: "C:/p", language: "de", store: { status: "ok", reason: null }, runs: [],
    planned: [{ plan_id: "plan-a", title: "A", coverage: "ready", goal: "G", last_change: inSession }, { title: "no id" }, null], diagnosis: { unreadable: [] }, authorizes: false }), { now: 1 });
  assert.deepEqual(read.planned, [{ id: "plan-a", title: "A", coverage: "ready", goal: "G", updatedAt: inSession }]);
  assert.deepEqual(snapshotFromRunView(JSON.stringify({ schema_version: "run-view/1", root: "C:/p", language: "de", store: { status: "ok", reason: null }, runs: [], authorizes: false }), { now: 1 }).planned, []);
}
console.log("Planned UR view tests passed");
