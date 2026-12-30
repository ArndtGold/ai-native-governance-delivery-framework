import assert from "node:assert/strict";
import { currentFixture } from "../../core/test/fixtures/current-run.js";
import { createRun } from "#agdf-core/control-state/run-state-repository.js";
import Ajv2020 from "ajv/dist/2020.js";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createControlInspectService } from "#agdf-core/control-inspect/service.js";
import {
  CONTROL_INSPECT_FUNCTION_DEFINITION,
  CONTROL_INSPECT_MAX_DEFINITION_BYTES,
  CONTROL_INSPECT_OUTPUT_SCHEMA,
  CONTROL_INSPECT_OUTPUT_TOO_LARGE_RECOVERY,
  OPERATION_CONTRACT_MODULES,
  controlInspectDefinitionBytes,
  inspectContractHelp,
  normalizeControlInspectInput,
  parseControlInspectFunctionArguments,
  serializeControlInspectResult,
} from "#agdf-core/control-inspect/contract.js";
import { CONTROL_INSPECT_OPERATIONS, validateReadSelection } from "#agdf-core/control-inspect/selection.js";
import { validateCommandOptions } from "../lib/cli/command-registry.js";
import { createMcpDispatchRuntime } from "../lib/mcp-dispatch-runtime.js";
import { interactionLocales, pluginDefinition } from "../lib/cli/runtime-context.js";
import { repository, addRun } from "./control-maintenance-fixtures.js";
import { readWorkInventory } from "#agdf-core/control-state/planned-inventory.js";
import { readRunInventory } from "#agdf-core/control-state/run-inventory-reader.js";
import { renderRunInventory } from "#agdf-core/interaction-presentation.js";
import { INVALID_PRESENTATION_LANGUAGE_CASES, VALID_PRESENTATION_LANGUAGE_CASES } from "./fixtures/skill-dispatch-language.js";

const cli = join(dirname(fileURLToPath(import.meta.url)), "..", "bin", "create-agdf.js");
const validateOutput = new Ajv2020({ strict: false }).compile(CONTROL_INSPECT_OUTPUT_SCHEMA);
const trustedContext = { surface: "claude", expectedVersion: pluginDefinition.version, interactionLocales };

// SDD-005: the definition is loaded into every session on every host.
assert.equal(CONTROL_INSPECT_FUNCTION_DEFINITION.name, "agdf_inspect");
assert.ok(controlInspectDefinitionBytes() <= CONTROL_INSPECT_MAX_DEFINITION_BYTES,
  `agdf_inspect definition is ${controlInspectDefinitionBytes()} bytes, cap ${CONTROL_INSPECT_MAX_DEFINITION_BYTES}`);
assert.deepEqual(CONTROL_INSPECT_FUNCTION_DEFINITION.inputSchema.properties.operation.enum, [...CONTROL_INSPECT_OPERATIONS]);
assert.deepEqual([...CONTROL_INSPECT_OPERATIONS], ["doctor", "gate-check", "delivery-map", "contract", "artifact-readiness", "authoring-inputs", "operation-contract", "operation-status", "native-qualification", "presentation-document", "presentation-preview", "runtime-generations", "project-state", "inventory", "planned-inventory", "planned-entry", "ur-review-context"]);
assert.equal(CONTROL_INSPECT_FUNCTION_DEFINITION.annotations.readOnlyHint, true);
assert.equal(CONTROL_INSPECT_FUNCTION_DEFINITION.outputSchema.properties.authorizes.const, false);
assert.match(CONTROL_INSPECT_FUNCTION_DEFINITION.description, /Use next_action\.call/);
assert.match(CONTROL_INSPECT_FUNCTION_DEFINITION.description, /primary_target,target_source/);
assert.match(CONTROL_INSPECT_FUNCTION_DEFINITION.description, /Run status needs run_id\+expected_revision_id/);
assert.match(inspectContractHelp().parameters.cursor.description, /copy next_cursor/);

// Published operation dependencies agree with the shared runtime policy.
const validateInspectSchema = new Ajv2020({ strict: false }).compile(CONTROL_INSPECT_FUNCTION_DEFINITION.inputSchema);
for (const [name, field] of Object.entries(CONTROL_INSPECT_FUNCTION_DEFINITION.inputSchema.properties)) {
  assert.ok(field.type || field.enum || field.$ref, `Missing visible input type: ${name}`);
  assert.ok(inspectContractHelp().parameters[name].description.length > 10, `Missing complete on-demand guidance: ${name}`);
}
for (const example of inspectContractHelp().examples) {
  assert.equal(validateInspectSchema(example), true, JSON.stringify(validateInspectSchema.errors));
  assert.doesNotThrow(() => normalizeControlInspectInput(parseControlInspectFunctionArguments(example, trustedContext)));
}
const catalogExample = inspectContractHelp().examples[1];
const catalogCursor = `${'0'.repeat(64)}:16`;
assert.equal(validateInspectSchema({ ...catalogExample, cursor: catalogCursor }), true);
assert.doesNotThrow(() => normalizeControlInspectInput(parseControlInspectFunctionArguments({ ...catalogExample, cursor: catalogCursor }, trustedContext)));
assert.equal(validateInspectSchema({ ...catalogExample, module: 'agdf_record/step.record', cursor: catalogCursor }), false);
assert.throws(() => normalizeControlInspectInput(parseControlInspectFunctionArguments({ ...catalogExample, module: 'agdf_record/step.record', cursor: catalogCursor }, trustedContext)));
for (const operation of CONTROL_INSPECT_OPERATIONS.filter(operation => !["artifact-readiness", "authoring-inputs", "operation-contract", "operation-status", "native-qualification", "presentation-document", "presentation-preview", "runtime-generations", "project-state", "planned-inventory", "planned-entry", "ur-review-context"].includes(operation))) {
  for (const allActive of [undefined, false, true]) {
    for (const variant of [undefined, "status-card", "approval-envelope"]) {
      for (const contractModule of [undefined, "quality"]) {
        const args = { operation, presentation_language: "de", working_directory: "/tmp",
          ...(allActive !== undefined ? { all_active: allActive } : {}),
          ...(variant !== undefined ? { variant } : {}),
          ...(contractModule !== undefined ? { module: contractModule } : {}) };
        let accepted = true;
        try { validateReadSelection({ operation, allActive, variant, contractModule, allowContractIndex: true }); } catch { accepted = false; }
        assert.equal(validateInspectSchema(args), accepted, JSON.stringify(args));
      }
    }
  }
}
const projectBinding = { operation: 'project-state', presentation_language: 'de', working_directory: '/tmp',
  target_source: 'explicit_target', primary_target: '/tmp' };
assert.equal(validateInspectSchema(projectBinding), true);
assert.doesNotThrow(() => normalizeControlInspectInput(parseControlInspectFunctionArguments(projectBinding, trustedContext)));
for (const field of ['target_source', 'primary_target']) {
  const missing = { ...projectBinding }; delete missing[field];
  assert.equal(validateInspectSchema(missing), false, `project-state requires ${field}`);
}
for (const fields of [{ run_id: 'foreign-run' }, { expected_revision_id: '00000000-0000-4000-8000-000000000000' },
  { gate: 'UR' }, { module: 'quality' }, { all_active: true }, { cursor: catalogCursor }]) {
  const invalid = { ...projectBinding, ...fields };
  assert.equal(validateInspectSchema(invalid), false, JSON.stringify(invalid));
  assert.throws(() => normalizeControlInspectInput(parseControlInspectFunctionArguments(invalid, trustedContext)));
}
const draftBinding = { operation: "artifact-readiness", presentation_language: "de", working_directory: "/tmp",
  target_source: "explicit_target", primary_target: "/tmp", run_id: "draft-run", gate: "PRD",
  expected_revision_id: "00000000-0000-4000-8000-000000000000" };
const { gate: _draftGate, ...runBinding } = draftBinding;
const closeoutInputs = { ...runBinding, operation: 'authoring-inputs', bundle: true, authoring_scope: 'delivery-closeout' };
const normalizeInspect = args => normalizeControlInspectInput(parseControlInspectFunctionArguments(args, trustedContext));
assert.equal(validateInspectSchema(closeoutInputs), true);
assert.equal(normalizeInspect(closeoutInputs).authoring_scope, 'delivery-closeout');
for (const invalid of [
  { ...closeoutInputs, bundle: false }, { ...closeoutInputs, authoring_scope: 'unknown' },
  { ...closeoutInputs, operation: 'project-state' }, { ...closeoutInputs, planning: { plan_id: 'planned', expected_digest: null } },
]) {
  assert.equal(validateInspectSchema(invalid), false);
  assert.throws(() => normalizeInspect(invalid));
}
assert.equal(validateInspectSchema(draftBinding), true);
for (const field of ["run_id", "gate", "expected_revision_id", "target_source", "primary_target"]) {
  const incomplete = { ...draftBinding }; delete incomplete[field];
  assert.equal(validateInspectSchema(incomplete), false, field);
}
for (const fields of [{ operation: "doctor" }, { gate: "QA" }, { expected_revision_id: "stale" }, { all_active: true }, { module: "quality" }, { variant: "status-card" }])
  assert.equal(validateInspectSchema({ ...draftBinding, ...fields }), false, JSON.stringify(fields));
const nativeBinding = { ...draftBinding, operation: 'native-qualification' }; delete nativeBinding.gate;
assert.equal(validateInspectSchema(nativeBinding), true);
for (const field of ['run_id', 'expected_revision_id', 'target_source', 'primary_target']) {
  const incomplete = { ...nativeBinding }; delete incomplete[field]; assert.equal(validateInspectSchema(incomplete), false, field);
}
assert.equal(validateInspectSchema({ ...nativeBinding, module: 'quality' }), false);
const generationsBinding = { ...nativeBinding, operation: 'runtime-generations' };
assert.equal(validateInspectSchema(generationsBinding), true);
for (const field of ['run_id', 'expected_revision_id', 'target_source', 'primary_target']) {
  const incomplete = { ...generationsBinding }; delete incomplete[field];
  assert.equal(validateInspectSchema(incomplete), false, `runtime-generations requires ${field}`);
}
for (const fields of [{ gate: 'PRD' }, { module: 'quality' }, { all_active: true }, { variant: 'status-card' }])
  assert.equal(validateInspectSchema({ ...generationsBinding, ...fields }), false, JSON.stringify(fields));
const documentBinding = { ...draftBinding, operation: 'presentation-document', presentation_id: draftBinding.expected_revision_id,
  target_id: 'sha256:' + 'a'.repeat(64) };
assert.equal(validateInspectSchema(documentBinding), true);
for (const field of ['run_id', 'gate', 'expected_revision_id', 'presentation_id', 'target_id', 'target_source', 'primary_target']) {
  const incomplete = { ...documentBinding }; delete incomplete[field]; assert.equal(validateInspectSchema(incomplete), false, field);
}
assert.equal(validateInspectSchema({ ...nativeBinding, target_id: documentBinding.target_id }), true);
for (const field of ['cursor', 'presentation_id']) {
  assert.equal(validateInspectSchema({ ...nativeBinding, [field]: documentBinding[field] ?? 'a'.repeat(64) + ':0' }), false, field);
}
const validatePublicOutput = new Ajv2020({ strict: false }).compile(CONTROL_INSPECT_FUNCTION_DEFINITION.outputSchema);
let invalidTargetCalls = 0;
const earlyInspect = createControlInspectService({ resolveTaskTarget: () => { invalidTargetCalls++; throw new Error("invalid selection reached target"); }, env: {} });
const observedInvalid = earlyInspect({ operation: "gate-check", variant: "status-card", allActive: true,
  presentationLanguage: "de", workingDirectory: "/tmp", interactionLocales, expectedVersion: pluginDefinition.version });
assert.equal(observedInvalid.outcome, "invalid_input");
assert.equal(observedInvalid.authorizes, false);
assert.equal(invalidTargetCalls, 0);
assert.match(observedInvalid.recovery.action, /doctor and delivery-map/);

// SDD-002: one rule set for CLI and MCP, identical wording.
const sharedCases = [
  [{ target: "gate-check", allActive: true, runId: "x" }, { operation: "gate-check", allActive: true }, "--all-active is supported only by doctor and delivery-map"],
  [{ target: "doctor", contractModule: "quality" }, { operation: "doctor", contractModule: "quality" }, "--module is supported only by contract"],
];
assert.throws(() => validateCommandOptions({ json: true, target: 'contract' }), /contract requires --module/);
assert.doesNotThrow(() => normalizeControlInspectInput(parseControlInspectFunctionArguments({ operation: 'contract', presentation_language: 'en', working_directory: '/tmp' }, trustedContext)));
// The variant rule exists only for the MCP tool; the CLI keeps its historical flag tolerance (no new public rejection).
assert.throws(() => validateReadSelection({ operation: "doctor", variant: "status-card" }), /supported only by gate-check/u);
assert.doesNotThrow(() => validateCommandOptions({ json: true, target: "doctor", statusCard: true }));
for (const [cliOptions, selection, message] of sharedCases) {
  assert.throws(() => validateCommandOptions({ json: true, ...cliOptions }), new RegExp(message.replaceAll("-", "\\-")), `CLI: ${message}`);
  assert.throws(() => validateReadSelection(selection), new RegExp(message.replaceAll("-", "\\-")), `shared: ${message}`);
}
assert.doesNotThrow(() => validateReadSelection({ operation: "gate-check", variant: "approval-envelope" }));
assert.doesNotThrow(() => validateReadSelection({ operation: "delivery-map", allActive: true }));

// Parsing rejects unknown and write-shaped operations before any evaluation.
assert.throws(() => parseControlInspectFunctionArguments({ operation: "run-approve", presentation_language: "en", working_directory: "/tmp", executable: "/bin/sh" }, trustedContext), /unsupported argument/u);
const inspect = createControlInspectService({ env: {} });
for (const operation of ["run-approve", "run-present", "status", "target-check", ""]) {
  const rejected = inspect({ operation, presentationLanguage: "en", workingDirectory: "/tmp", interactionLocales, expectedVersion: "0.0.0" });
  assert.equal(rejected.outcome, "invalid_input", operation);
  assert.equal(rejected.authorizes, false);
  assert.equal(rejected.report, null);
}
const sharedOverMcp = inspect({ operation: "doctor", contractModule: "quality", presentationLanguage: "en", workingDirectory: "/tmp", interactionLocales, expectedVersion: "0.0.0" });
assert.equal(sharedOverMcp.outcome, "invalid_input");
assert.equal(sharedOverMcp.recovery.action, "--module is supported only by contract", "MCP reuses the CLI wording");
assert.deepEqual(sharedOverMcp.diagnostics, [{ code: "inspect_input_invalid", field: "module" }]);

// Exact observed typo must point to the input field and a canonical usable selector,
// before target resolution. Localized recovery must not force a source-code search.
for (const language of ['en', 'de']) for (const module of ['prepare/presentation.prepare', 'agdf_record/approval.record', 'shell/execute', 'agdf_prepare/presentation.prepare/extra', undefined]) {
  const rejected = earlyInspect({ operation: 'operation-contract', contractModule: module, presentationLanguage: language,
    workingDirectory: '/tmp', targetSource: 'explicit_target', primaryTarget: '/tmp', runId: 'inspect-probe',
    expectedRevisionId: '00000000-0000-4000-8000-000000000000', interactionLocales, expectedVersion: pluginDefinition.version });
  assert.equal(rejected.outcome, 'invalid_input'); assert.equal(rejected.terminal, true);
  assert.equal(rejected.authorizes, false); assert.equal(rejected.report, null);
  assert.deepEqual(rejected.diagnostics, [{ code: 'inspect_input_invalid', field: 'module', allowed_values: [...OPERATION_CONTRACT_MODULES] }]);
  assert.match(rejected.recovery.action, /agdf_prepare\/presentation\.prepare/);
  assert.match(rejected.recovery.action, language === 'de' ? /Ungültiger Wert für module\. Erlaubt:/ : /Invalid value for module\. Allowed:/);
  assert.equal(validateOutput(rejected), true, JSON.stringify(validateOutput.errors));
}
assert.equal(invalidTargetCalls, 0);

// AC-005: language matrix behaves like dispatch, envelopes stay non-authorizing.
for (const row of INVALID_PRESENTATION_LANGUAGE_CASES) {
  const input = { operation: "doctor", workingDirectory: "/tmp", interactionLocales, expectedVersion: "0.0.0" };
  if (!row.omit) input.presentationLanguage = row.value;
  const result = inspect(input);
  assert.equal(result.outcome, "invalid_input", row.id);
  assert.equal(result.authorizes, false, row.id);
}

function snapshot(root) {
  const entries = new Map();
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else entries.set(path, `${statSync(path).mtimeMs}:${createHash("sha256").update(readFileSync(path)).digest("hex")}`);
    }
  };
  visit(root);
  return entries;
}
// Evaluation timestamps differ per call; parity is asserted on every other field.
const stable = (value) => JSON.stringify(value).replace(/"checked_at":"[^"]*"/gu, "\"checked_at\":\"<timestamp>\"");
function cliJson(args, root) {
  const run = spawnSync(process.execPath, [cli, ...args, "--dir", root, "--json"], { encoding: "utf8" });
  assert.ok([0, 2].includes(run.status), `${args.join(" ")}: ${run.stderr}`);
  return JSON.parse(run.stdout);
}
function cliText(args, root) {
  const run = spawnSync(process.execPath, [cli, ...args, "--dir", root], { encoding: "utf8" });
  assert.ok([0, 2].includes(run.status), `${args.join(" ")}: ${run.stderr}`);
  return run.stdout.replace(/\n$/u, "");
}

// macOS may expose the same temporary directory as /var and /private/var. Both surfaces
// receive the canonical path so the report comparison tests content rather than an alias.
const fixtureCleanup = [];
const root = realpathSync(mkdtempSync(join(tmpdir(), "agdf-control-inspect-")));
try {
  const f = currentFixture({ after: fn => fixtureCleanup.push(fn) }, { root });
  createRun(root, 'inspect-run');
  const urText = "# UR: Inspect\n\nStatus: draft\n\n## Problem\nRead operations need one MCP surface. The user should review this document before approval.\n\n## Goal\nInspect control state without a shell.\n\n## Scope\nRead-only operations.\n\n## AGDF Approval Summary (de; source=en)\n- Problem: Leseoperationen brauchen eine MCP-Oberfläche.\n- Ziel: Kontrollzustand ohne Shell prüfen.\n- Umfang: Nur lesende Operationen.\n";
  const revision = readFileSync(join(root, '.agdf/control/runs/inspect-run/RUN_STATE.md'), 'utf8').match(/^- revision_id: (.+)$/mu)[1];
  const binding = { run_id: 'inspect-run', expected_revision_id: revision };
  const recorded = f.call('step.record', { step: 'ur', title: 'Inspect run', source: f.material(binding, 'UR', urText) }, binding);
  assert.equal(recorded.outcome, 'accepted', JSON.stringify(recorded));

  const base = { workingDirectory: root, targetSource: "explicit_target", primaryTarget: root, interactionLocales, expectedVersion: pluginDefinition.version };
  // Advisory composition failure cannot turn a readable report into an evaluator error.
  const originalReport = inspect({ ...base, operation: 'gate-check', presentationLanguage: 'de', runId: 'inspect-run' }).report;
  for (const status of [originalReport.status, 'blocked']) {
    const report = { ...originalReport, status, status_card: { ...originalReport.status_card } };
    Object.defineProperty(report.status_card, 'runState', { get() { throw new Error('injected advisory failure'); } });
    const faultyNavigation = createControlInspectService({ evaluateGateCheck: () => report });
    const isolated = faultyNavigation({ ...base, operation: 'gate-check', presentationLanguage: 'de', runId: 'inspect-run' });
    assert.equal(isolated.outcome, 'inspect_result');
    assert.equal(isolated.report, report, 'complete original report object retained');
    assert.deepEqual(isolated.presentation, originalReport.status_presentation);
    assert.equal(isolated.navigation, undefined);
    assert.equal(isolated.authorizes, false);
    assert.equal(validateOutput(isolated), true, JSON.stringify(validateOutput.errors));
  }
  const failingEvaluator = createControlInspectService({ evaluateGateCheck() { throw new Error('injected evaluator failure'); } });
  const evaluatorFailure = failingEvaluator({ ...base, operation: 'gate-check', presentationLanguage: 'de', runId: 'inspect-run' });
  assert.equal(evaluatorFailure.outcome, 'evaluator_error', 'original evaluation errors are never swallowed');
  assert.equal(evaluatorFailure.navigation, undefined);

  const before = snapshot(join(root, ".agdf", "control"));
  const controlTreeBefore = readdirSync(join(root, ".agdf", "control")).sort();

  // AC-001: report parity with the CLI --json object, both registered locales, every operation and variant.
  const parityCases = [
    ["doctor", {}, ["doctor", "--run", "inspect-run"]],
    ["doctor", { allActive: true }, ["doctor", "--all-active"]],
    ["gate-check", {}, ["gate-check", "--run", "inspect-run"]],
    ["gate-check", { variant: "status-card" }, ["gate-check", "--run", "inspect-run"]],
    ["gate-check", { variant: "approval-envelope" }, ["gate-check", "--run", "inspect-run"]],
    ["delivery-map", {}, ["delivery-map", "--run", "inspect-run"]],
    ["delivery-map", { allActive: true }, ["delivery-map", "--all-active"]],
  ];
  for (const language of ["en", "de"]) {
    for (const [operation, extra, cliArgs] of parityCases) {
      const result = inspect({ ...base, operation, presentationLanguage: language, runId: extra.allActive ? undefined : "inspect-run", ...extra });
      assert.equal(result.outcome, "inspect_result", `${language} ${operation} ${JSON.stringify(extra)}: ${JSON.stringify(result.diagnostics)} ${result.recovery?.action ?? ""}`);
      assert.equal(result.authorizes, false);
      assert.equal(validateOutput(result), true, JSON.stringify(validateOutput.errors));
      assert.equal(result.terminal, false);
      const expected = cliJson(operation === "gate-check" ? [...cliArgs, "--language", language] : cliArgs, root);
      assert.equal(stable(result.report), stable(expected), `${language} ${operation} ${JSON.stringify(extra)} report parity`);
      if (operation === "gate-check") {
        const flag = extra.variant === "approval-envelope" ? "--approval-envelope"
          : extra.variant === "status-card" ? "--status-card" : null;
        const expectedMarkdown = flag
          ? cliText([...cliArgs, flag, "--language", language], root)
          : expected.status_presentation?.markdown;
        assert.equal(result.presentation?.markdown, expectedMarkdown, `${language} ${operation} ${JSON.stringify(extra)} CLI Markdown parity`);
        if (flag && expected.approval_presentation?.preview_markdown) {
          assert.equal(result.presentation.markdown, expected.approval_presentation.preview_markdown,
            "a read-only gate variant exposes the preview, never the unbound approval question");
        }
        assert.equal(result.presentation.authorizes, false);
      }
    }
    for (const module of pluginDefinition.runtimeContract.modules.map((path) => path.split("/").pop().replace(/\.md$/u, ""))) {
      const result = inspect({ ...base, operation: "contract", presentationLanguage: language, contractModule: module });
      assert.equal(result.outcome, "inspect_result", `${language} contract ${module}: ${JSON.stringify(result.diagnostics)}`);
      assert.equal(result.terminal, false);
      assert.equal(validateOutput(result), true, JSON.stringify(validateOutput.errors));
      const run = spawnSync(process.execPath, [cli, "contract", "--module", module, "--json"], { encoding: "utf8" });
      assert.equal(run.status, 0, run.stderr);
      assert.equal(JSON.stringify(result.report), JSON.stringify(JSON.parse(run.stdout)), `${language} contract ${module} parity`);
      assert.equal(result.presentation.markdown, result.report.content);
    }
  }
  for (const [variant, flag] of [["status-card", "--status-card"], ["approval-envelope", "--approval-envelope"]]) {
    const blocked = inspect({ ...base, operation: "gate-check", presentationLanguage: "en", runId: "missing-run", variant });
    assert.equal(blocked.outcome, "inspect_result");
    assert.equal(blocked.presentation?.markdown,
      cliText(["gate-check", "--run", "missing-run", flag, "--language", "en"], root),
      `${variant} also matches CLI output when the gate is not ready`);
  }
  const unknownModule = inspect({ ...base, operation: "contract", presentationLanguage: "en", contractModule: "does-not-exist" });
  assert.equal(unknownModule.outcome, "invalid_input");
  assert.match(unknownModule.recovery.action, /^module_unknown: does-not-exist\. Available modules: /u);

  // AC-003: presentation_required supplies a bound preparation call without emitting a duplicate preview.
  const runtime = createMcpDispatchRuntime({ surface: "claude", verifyRuntime: () => {} });
  const dispatch = runtime.tool("agdf_dispatch");
  const presented = dispatch.execute(dispatch.parse({
    skill_id: "gate-check", presentation_language: "de", working_directory: root,
    target_source: "explicit_target", primary_target: root, run_id: "inspect-run", intake: true, intake_mode: "resume",
  }));
  assert.equal(presented.outcome, "intake_continuation", JSON.stringify(presented.diagnostics));
  assert.equal(presented.continuation.phase, "presentation_required");
  assert.equal(presented.host_action.mode, "continue_delivery_intake", "the preview does not make the result terminal");
  assert.equal(presented.presentation, null, 'MCP routing does not emit a duplicate decision preview');
  const gate = cliJson(["gate-check", "--run", "inspect-run", "--language", "de"], root);
  assert.equal(presented.continuation.control_transport, 'typed_mcp');
  assert.equal(presented.continuation.next_calls.length, 1, 'Ready preparation needs no extra contract lookup.');
  const prepareCall = presented.continuation.next_calls[0];
  assert.equal(prepareCall.tool, 'agdf_prepare');
  assert.equal(prepareCall.arguments.command.kind, 'presentation.prepare');
  assert.equal(prepareCall.arguments.command.payload.gate, gate.current_gate);
  assert.equal(prepareCall.arguments.run_id, 'inspect-run');
  assert.equal(prepareCall.arguments.expected_revision_id, gate.approval_presentation.revision_id);
  assert.equal(prepareCall.arguments.presentation_language, 'de');
  assert.doesNotThrow(() => runtime.tool('agdf_prepare').parse(prepareCall.arguments));
  assert.equal(presented.continuation.steps, undefined, 'available MCP control needs no validator shell step');


  // AC-002: no operation, rejected call or dispatch preview wrote under .agdf/control.
  assert.deepEqual([...snapshot(join(root, ".agdf", "control")).entries()], [...before.entries()], "read operations must not change the control tree");
  assert.deepEqual(readdirSync(join(root, ".agdf", "control")).sort(), controlTreeBefore);

  // AC-003 continued: the binding write still happens only through run-present, and its digests match the preview.
  const presentRun = spawnSync(process.execPath, [cli, "run-present", "--dir", root, "--run", "inspect-run", "--gate", "UR", "--revision", gate.approval_presentation.revision_id, "--language", "de"], { encoding: "utf8" });
  assert.equal(presentRun.status, 0, presentRun.stderr);
  const preparation = JSON.parse(presentRun.stdout);
  assert.equal(preparation.outcome, "accepted", JSON.stringify(preparation));
  const present = preparation.family_result;
  assert.equal(present.summary_digest, gate.approval_presentation.summary_digest);
  assert.equal(present.artefact_digest, gate.approval_presentation.artefact_digest);
  assert.equal(present.text, gate.approval_presentation.markdown, "run-present binds the exact decision text rather than embedding the read-only status preview");
  assert.equal(readFileSync(join(root, '.agdf/control/runs/inspect-run/control/presentations', `${present.presentation_id}.document`), 'utf8'),
    gate.approval_presentation.document_content, "the bound document snapshot remains the exact reviewed source");
  const approveWithoutPresentation = spawnSync(process.execPath, [cli, "run-approve", "--dir", root, "--run", "inspect-run", "--gate", "UR", "--revision", gate.approval_presentation.revision_id, "--response", "Approval: UR"], { encoding: "utf8" });
  assert.notEqual(approveWithoutPresentation.status, 0, "approval without a presentation id stays rejected");

  // Unresolved target: orientation instead of evaluation, still read-only.
  const fake = mkdtempSync(join(tmpdir(), "agdf-inspect-fake-"));
  try {
    mkdirSync(join(fake, ".git"));
    const unresolved = inspect({ operation: "doctor", presentationLanguage: "en", workingDirectory: fake, targetSource: "explicit_target", primaryTarget: fake, interactionLocales, expectedVersion: pluginDefinition.version });
    assert.equal(unresolved.outcome, "target_unresolved");
    assert.equal(unresolved.presentation?.semantic_block, "task_target_orientation");
    assert.equal(unresolved.report, null);
  } finally {
    rmSync(fake, { recursive: true, force: true });
  }

  // The owned runtime exposes the shared read boundary and the five command groups.
  assert.deepEqual(runtime.tools.map((tool) => tool.name), ["agdf_dispatch", "agdf_inspect", "agdf_project", "agdf_run", "agdf_prepare", "agdf_record", "agdf_approve", "agdf_revise", "agdf_closeout"]);
  const inspectTool = runtime.tool("agdf_inspect");
  const viaRuntime = await inspectTool.execute(inspectTool.parse({ operation: "doctor", presentation_language: "en", working_directory: root, target_source: "explicit_target", primary_target: root, run_id: "inspect-run" }));
  assert.equal(viaRuntime.outcome, "inspect_result");
  const expectedDoctor = cliJson(["doctor", "--run", "inspect-run"], root);
  assert.equal(stable(Object.fromEntries(Object.keys(expectedDoctor).map(key => [key, viaRuntime.report[key]]))), stable(expectedDoctor));
  assert.equal(viaRuntime.report.completeness, 'complete');
  await runtime.close();
  for (const row of VALID_PRESENTATION_LANGUAGE_CASES) {
    const result = inspectTool.execute(inspectTool.parse({ operation: "gate-check", presentation_language: row.value, working_directory: root, target_source: "explicit_target", primary_target: root, run_id: "inspect-run" }));
    assert.equal(result.outcome, "inspect_result", row.id);
    assert.equal(result.report.status_card.presentation_language, row.expectedLocale, row.id);
  }
  // CR-01: an oversize result (e.g. delivery-map all_active on a large repository) keeps the inspect shape.
  const oversize = JSON.parse(serializeControlInspectResult({ ...viaRuntime, report: { pad: "x".repeat(1024 * 1024 + 1) } }));
  assert.equal(oversize.outcome, "evaluator_error");
  assert.equal(oversize.operation, "doctor");
  assert.equal(oversize.report, null);
  assert.equal(oversize.recovery.action, CONTROL_INSPECT_OUTPUT_TOO_LARGE_RECOVERY);
  assert.deepEqual(oversize.diagnostics, [{ code: "inspect_output_too_large" }]);
  assert.deepEqual(Object.keys(oversize), Object.keys(viaRuntime), "oversize fallback keeps every inspect result key");
  assert.equal(JSON.parse(runtime.tool("agdf_inspect").serialize(viaRuntime)).outcome, "inspect_result");
  const inspectFailure = runtime.failure("dispatch_timeout", "agdf_inspect");
  assert.equal(inspectFailure.outcome, "evaluator_error");
  assert.equal(inspectFailure.authorizes, false);
  assert.equal(Object.hasOwn(inspectFailure, "report"), true, "inspect failures use the inspect result shape");
  for (const output of [viaRuntime, oversize, inspectFailure]) {
    assert.equal(validatePublicOutput(output), true, JSON.stringify(validatePublicOutput.errors));
    assert.equal(validateOutput(output), true, JSON.stringify(validateOutput.errors));
    for (const field of ["report", "presentation", "host_action", "recovery", "runtime", "target", "timing", "diagnostics"]) {
      assert.equal(validateOutput({ ...output, [field]: 42 }), false, `${field} rejects primitive output`);
    }
  }
  for (const mutation of [{ markdown: 42 }, {}]) assert.equal(validateOutput({ ...viaRuntime, presentation: mutation }), false);
  for (const mutation of [{ action: 42 }, {}]) assert.equal(validateOutput({ ...inspectFailure, recovery: mutation }), false);
  assert.equal(validateOutput({ ...inspectFailure, host_action: { ...inspectFailure.host_action, text: 42 } }), false);

  const unresolvedOutput = inspect({ ...base, presentationLanguage: "en", operation: "doctor", primaryTarget: undefined, targetSource: undefined });
  assert.equal(unresolvedOutput.outcome, "target_unresolved");
  const invalidOutput = inspect({ ...base, presentationLanguage: "en", operation: "unsupported" });
  for (const output of [viaRuntime, unresolvedOutput, invalidOutput, inspectFailure, oversize]) {
    assert.equal(validateOutput(output), true, JSON.stringify(validateOutput.errors));
    assert.equal(output.terminal, output.outcome !== "inspect_result");
    if (output.host_action.source === "presentation.markdown") assert.equal(output.host_action.text, output.presentation.markdown);
    if (output.host_action.source === "recovery.action") assert.equal(output.host_action.text, output.recovery.action);
    for (const patch of [
      { terminal: !output.terminal },
      { host_action: { ...output.host_action, source: output.host_action.source === "report" ? "recovery.action" : "report" } },
      { host_action: { ...output.host_action, mode: output.terminal ? "consume_report_and_continue" : "transmit_recovery_verbatim_and_stop" } },
    ]) assert.equal(validateOutput({ ...output, ...patch }), false, JSON.stringify(patch));
  }
  for (const patch of [
    { report: null }, { recovery: { action: "unexpected" } },
    { target: { ...viaRuntime.target, resolution_state: "unresolved" } },
    { host_action: { ...viaRuntime.host_action, source: "presentation.markdown", text: "missing presentation" } },
    { presentation: { markdown: "unbound presentation" } },
  ]) assert.equal(validateOutput({ ...viaRuntime, ...patch }), false, JSON.stringify(patch));
  assert.equal(validateOutput({ ...unresolvedOutput, presentation: null }), false);
  assert.equal(validateOutput({ ...inspectFailure, recovery: null }), false);
  assert.equal(runtime.tool("agdf_write"), null);
} finally {
  for (const close of fixtureCleanup) close();
  rmSync(root, { recursive: true, force: true });
}

// Run inventory (SCN-011, SCN-013): doctor carries it additively; the CLI command prints the same list.
{
  const base = mkdtempSync(join(tmpdir(), "agdf-inventory-cli-"));
  try {
    const repo = repository(base, "repo");
    execFileSync("git", ["init", "--quiet", repo]);
    addRun(repo, "alpha"); addRun(repo, "beta", { sealed: true });
    addRun(repo, "gamma", { transform: (text) => text.replace("lifecycle: active", "lifecycle: completed") });
    addRun(repo, "delta", { transform: (text) => text.replace("lifecycle: active", "lifecycle: abandoned") });
    writeFileSync(addRun(repo, "broken"), "malformed run record\n");
    const run = (...args) => spawnSync(process.execPath, [cli, ...args, "--dir", repo], { encoding: "utf8" });
    const doctor = JSON.parse(run("doctor", "--all-active", "--json").stdout);
    assert.deepEqual(Object.keys(doctor.inventory), ["state", "active_count", "counts", "runs"]);
    assert.equal(doctor.inventory.state, "incomplete");
    assert.equal(doctor.inventory.active_count, doctor.runs.length);
    assert.deepEqual(doctor.inventory.runs.filter((entry) => entry.valid && entry.lifecycle === "active").map((entry) => entry.run_id).sort(),
      doctor.runs.map((entry) => entry.run_id).sort());
    assert.ok(!doctor.findings.some((finding) => String(finding.code).startsWith("AGDF_RUN_INVENTORY")), "the inventory adds no doctor finding");
    const listed = readRunInventory(repo);
    assert.deepEqual(doctor.inventory.runs, listed.runs);
    assert.deepEqual(doctor.inventory.counts, listed.counts);
    assert.deepEqual(listed.runs.map((entry) => entry.run_id).at(-1), "delta", "ended runs follow as history");
    const json = run("inventory", "--json", "--language", "en");
    assert.equal(json.status, 0, json.stderr);
    assert.deepEqual(JSON.parse(json.stdout), readWorkInventory(repo, { language: "en" }));
    const text = run("inventory", "--language", "de");
    assert.equal(text.status, 0, text.stderr);
    assert.equal(text.stdout, "run: Alpha · available\nrun: Beta · available\nrun: Broken · unavailable\nrun: Gamma · available\nrun: Delta · available\n");
    for (const [extra, message] of [[["--run", "alpha"], /--run is not supported by inventory/u], [["--all-active"], /--all-active is supported only by doctor and delivery-map/u]]) {
      const refused = run("inventory", "--json", ...extra);
      assert.notEqual(refused.status, 0, extra.join(" "));
      assert.match(refused.stderr, message, extra.join(" "));
    }
    // CR-F01: the surface-local validator the plugin ships serves the routing fallback.
    const validator = join(dirname(cli), "agdf-validator.js");
    const viaValidator = spawnSync(process.execPath, [validator, "inventory", "--json", "--language", "en", "--dir", repo], { encoding: "utf8" });
    assert.equal(viaValidator.status, 0, viaValidator.stderr);
    assert.deepEqual(JSON.parse(viaValidator.stdout), readWorkInventory(repo, { language: "en" }));
    // CR-F02: an authored title cannot inject links, HTML or break the bold span.
    const hostile = renderRunInventory({ ...listed, runs: [{ ...listed.runs[0], title: "[x](javascript:alert(1)) <img onerror=x> **b** _i_ \\" }] }, interactionLocales, "en").markdown;
    assert.ok(hostile.includes("- **\\[x\\]\\(javascript:alert\\(1\\)\\) \\<img onerror=x\\> b \\_i\\_ \\\\** · "), hostile);
  } finally { rmSync(base, { recursive: true, force: true }); }
}

console.log("control-inspect parity, shared selection, read-only and preview tests passed.");
