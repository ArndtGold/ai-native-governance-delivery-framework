import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { npmInvocation } from "../lib/installers/npm-invocation.js";

const packageRoot = fileURLToPath(new URL("../../../dist/npm/create-agdf/", import.meta.url));
const npmCache = mkdtempSync(join(tmpdir(), "create-agdf-npm-cache-"));
let packOutput;
try {
  const pack = npmInvocation(["pack", "--dry-run", "--json"]);
  packOutput = execFileSync(pack.executable, pack.args, {
    cwd: packageRoot,
    encoding: "utf8",
    stdio: "pipe",
    env: { ...process.env, npm_config_cache: npmCache },
  });
} finally {
  rmSync(npmCache, { recursive: true, force: true });
}
const packageManifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const reportStarts = [...packOutput.matchAll(/^(?:\[|\{)$/gm)];
assert.ok(reportStarts.length, "npm pack must emit a JSON report after prepack output");
const rawReport = JSON.parse(packOutput.slice(reportStarts.at(-1).index));
const packageReport = Array.isArray(rawReport) ? rawReport[0] : rawReport[packageManifest.name];
const files = packageReport?.files?.map((entry) => entry.path) ?? [];
const pluginDefinition = JSON.parse(readFileSync(new URL("../../../plugins/agdf/meta/agdf-plugin.definition.json", import.meta.url), "utf8"));
const required = [
  "LICENSE",
  "NOTICE",
  "bin/create-agdf.js",
  "package.json",
  "generated/.opencode/AGDF.md",
  "generated/.opencode/agdf-agent-router.md",
  "generated/plugins/agdf/.codex-plugin/plugin.json",
  'generated/plugins/agdf-planning/plugin.json',
  'generated/plugins/agdf-planning/.codex-plugin/plugin.json',
  'generated/plugins/agdf-planning/skills/planning/SKILL.md',
  'generated/plugins/agdf-planning/meta/agdf-planning.definition.json',
  "generated/plugins/agdf/.claude-plugin/plugin.json",
  "generated/plugins/agdf/companion/activity.mjs",
  "generated/plugins/agdf/hooks/codex.json",
  "generated/plugins/agdf/hooks/companion-activity.mjs",
  "generated/plugins/agdf/companion/companion.json",
  "generated/plugins/agdf/companion/hooks.json",
  "generated/plugins/agdf/companion/register.mjs",
  "generated/plugins/copilot/agdf/plugin.json",
  "generated/plugins/copilot/agdf/com.github.copilot/hooks/hooks.json",
  "generated/plugins/copilot/agdf/skills/agdf-gate-check/SKILL.md",
  "generated/plugins/copilot/agdf/skills/agdf-runtime-contract.md",
  "generated/plugins/copilot/agdf/skills/contracts/interaction.md",
  "generated/plugins/copilot/agdf/control/templates/artefacts/UR.md",
  "generated/plugins/copilot/agdf/.agdf-payload-inventory.json",
  "generated/plugins/copilot/agdf/runtime/agdf-local.js",
  "generated/plugins/copilot/agdf/runtime/runtime-manifest.json",
  "generated/plugins/copilot/agdf/runtime/create-agdf/bin/agdf-validator.js",
  "generated/plugins/copilot/agdf/runtime/create-agdf/lib/runtime/validator-application.js",
  "generated/plugins/agdf/runtime/agdf-local.js",
  "generated/plugins/agdf/runtime/runtime-manifest.json",
  "generated/plugins/agdf/runtime/create-agdf/bin/agdf-validator.js",
  "generated/plugins/agdf/runtime/create-agdf/lib/runtime/validator-application.js",
  "generated/plugins/agdf/scripts/check-runtime-integrity.mjs",
  "generated/plugins/agdf/scripts/codex-companion-hooks.mjs",
  "generated/plugins/agdf/scripts/agent-skills-conformance.mjs",
  "generated/plugins/agdf/scripts/instruction-footprint.mjs",
  "generated/plugins/agdf/meta/agent-skills-conformance.json",
  "generated/plugins/agdf/skills/ux-intent-definition/SKILL.md",
  "generated/plugins/agdf/skills/ux-intent-definition/help.md",
  "generated/plugins/agdf/control/templates/artefacts/UX_INTENT_DEFINITION.md",
  "generated/submissions/openai/agdf/.codex-plugin/plugin.json",
  "generated/submissions/openai/agdf/plugin.json",
  "generated/submissions/openai/agdf/submission/openai/inventory.json",
  "generated/submissions/openai/agdf/submission/openai/readiness.json",
  "generated/submissions/openai/agdf/submission/openai/readiness.md",
];
for (const name of ["UR.md", "PRD.md", "SD.md", "TP.md", "UX_INTENT_DEFINITION.md",
  "BROWNFIELD_REVIEW.md", "VERIFIED_CHANGE.md", "QA_REPORT.md", "OR.md"]) {
  required.push(`generated/plugins/copilot/agdf/control/templates/artefacts/${name}`);
  required.push(`generated/plugins/agdf/control/templates/artefacts/${name}`);
}
for (const name of ['agdf-defaults.json', 'agdf-defaults.schema.json']) {
  required.push(`generated/plugins/agdf/meta/${name}`);
  for (const profile of ['generated/plugins/agdf', 'generated/plugins/copilot/agdf'])
    required.push(`${profile}/runtime/create-agdf/generated/plugins/agdf/meta/${name}`);
}
for (const path of required) {
  assert.equal(files.filter((candidate) => candidate === path).length, 1, `package must contain ${path} exactly once`);
}
for (const excluded of [
  "generated/plugins/agdf/plugin.json",
  "generated/plugins/agdf/host-templates/shared/hooks/hooks.json",
  "generated/plugins/agdf/hooks/copilot-hooks.json",
  "generated/plugins/agdf/copilot-skills/agdf-gate-check/SKILL.md",
]) assert.equal(files.includes(excluded), false, `shared plugin package must exclude Copilot-only path ${excluded}`);
// The Claude UI ships in the shared runtime plugin. Core modules ship per runtime profile.
const CORE_COMPANION = /(^|\/)runtime\/core\/lib\/companion\/[^/]+$/u;
// The single journal reader ships in every profile because run-view imports it (run run-71aa7dbb, SDD-002).
const CORE_COMPANION_FILES = ["codex-continuation-binding.js", "codex-continuation.js", "event-label.js", "events.js", "figure-state.js", "journal.js", "read-companion-events.js", "run-view.js"];
// scripts/core-projection.mjs keeps the Codex chat delivery and activity modules out of the core profile.
const COCKPIT_COMPANION_FILES = ["activity.js", "codex-activity.js", "codex-chat-delivery.js", ...CORE_COMPANION_FILES].sort();
assert.deepEqual(files.filter((path) => path.includes("/companion/") && !path.startsWith("generated/plugins/agdf/companion/") && !CORE_COMPANION.test(path)), [],
  "package must carry the Claude companion only under generated/plugins/agdf/companion/");
for (const [runtimeRoot, expected] of [
  ["runtime/core/lib/companion/", COCKPIT_COMPANION_FILES],
  ["generated/plugins/agdf/runtime/create-agdf/runtime/core/lib/companion/", COCKPIT_COMPANION_FILES],
  ["generated/plugins/copilot/agdf/runtime/create-agdf/runtime/core/lib/companion/", CORE_COMPANION_FILES],
]) {
  assert.deepEqual(files.filter((path) => path.startsWith(runtimeRoot)).map((path) => path.slice(runtimeRoot.length)).sort(), expected,
    `${runtimeRoot} must hold exactly the Core companion modules for its profile`);
}
assert.equal(new Set(files).size, files.length, "package file inventory must not contain duplicate paths");
assert.equal(packageManifest.files.includes("generated"), false, "package manifest must not include the unbounded generated tree");
assert.equal(
  files.some((path) => path.includes("/.agdf-build-") || path.includes("/agdf 2/") || path.startsWith("generated/submissions/openai/agdf 2/")),
  false,
  "package must exclude stale build directories and non-canonical OpenAI submission siblings",
);
assert.equal(
  files.filter((path) => path.startsWith("generated/submissions/openai/")).every((path) => path.startsWith("generated/submissions/openai/agdf/")),
  true,
  "only the canonical OpenAI submission directory may be packed",
);
const expectedContractNames = new Set(pluginDefinition.runtimeContract.modules.map((path) => path.slice("meta/contracts/".length)));
for (const path of files.filter((candidate) => candidate.startsWith("generated/.opencode/contracts/"))) {
  assert.equal(expectedContractNames.has(path.slice("generated/.opencode/contracts/".length)), true, `package must not contain unknown OpenCode contract ${path}`);
}
const expectedOpenCodeSkills = new Set(pluginDefinition.skillSet.map(({ slug }) => `${pluginDefinition.opencode.skillPrefix}${slug}`));
for (const path of files.filter((candidate) => candidate.startsWith("generated/.opencode/skills/"))) {
  const match = /^generated\/\.opencode\/skills\/([^/]+)\/SKILL\.md$/.exec(path);
  assert.ok(match && expectedOpenCodeSkills.has(match[1]), `package must not contain unknown OpenCode skill content ${path}`);
}
for (const retiredPath of [
  "generated/AGENTS.md",
  "generated/.github/copilot-instructions.md",
  "generated/.github/instructions/agdf-governance.instructions.md",
]) assert.equal(files.includes(retiredPath), false, `package must not contain retired Copilot repository projection ${retiredPath}`);
assert.equal(files.some((path) => path.startsWith("generated/.github/skills/")), false, "package must not contain retired Copilot repository skills");
for (const [name, target] of Object.entries(packageManifest.bin ?? {})) {
  assert.equal(files.includes(target.replace(/^\.\//, "")), true, `declared bin ${name} must exist in packed files`);
}
for (const [name, target] of Object.entries(packageManifest.exports ?? {})) {
  assert.equal(typeof target, "string", `export ${name} must be a direct string target`);
  assert.equal(files.includes(target.replace(/^\.\//, "")), true, `declared export ${name} must exist in packed files`);
}
assert.equal(files.some((path) => path.startsWith("plugins/agdf/runtime/")), false, "package must not leak a source plugin runtime path");
const sessionCommands = ["session-command.js", ...["codex", "claude", "copilot", "opencode"]
  .map(host => `${host}/session-command.js`)];
const reviewClient = ["codex/ur-review.js", "codex/review-transport.js", "codex/review-assignment.js",
  "codex/review-host.js", "codex/review-session.js"];
const adapters = "lib/host-adapters/";
const pluginRuntime = "generated/plugins/agdf/runtime/create-agdf/" + adapters;
const copilotRuntime = "generated/plugins/copilot/agdf/runtime/create-agdf/" + adapters;
for (const leaf of [...sessionCommands, ...reviewClient]) assert.ok(files.includes(adapters + leaf), leaf);
// Only the full plugin carries the explicitly imported Codex client. Pin the
// entire inventory so extra adapters (including installer code) fail closed.
assert.deepEqual(files.filter(path => path.includes("/runtime/create-agdf/lib/host-adapters/")).sort(), [
  ...sessionCommands.map(leaf => copilotRuntime + leaf),
  ...[...sessionCommands, ...reviewClient].map(leaf => pluginRuntime + leaf),
].sort());
for (const leaf of reviewClient) {
  assert.deepEqual(readFileSync(join(packageRoot, pluginRuntime + leaf)), readFileSync(join(packageRoot, adapters + leaf)), leaf);
}
for (const host of ["codex", "claude", "copilot"]) assert.ok(files.includes(`lib/host-adapters/${host}/plugin.js`));
assert.equal(files.some(path => path.includes("/host-compatibility/") || path.startsWith("evals/")), false, "repository comparison tooling and observations must not ship");
console.log(`Package contents tests passed (${files.length} files; complete release-built plugin present)`);
