import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";
import { inspectStartupCompatibility, startupMaintenanceInvocation, summarizeStartupDoctor } from "../lib/control-maintenance/startup.js";
import { runControlMaintenance } from "#agdf-core/control-maintenance/service.js";
import { renderStartupControlNotice } from "#agdf-core/control-maintenance/presentation.js";
import { runtimeCheckCapabilityIdentity, fixedRuntimeCheckCommand } from "../lib/runtime-check-consent/contract.js";
import { digestNormalizedPluginSource } from "../lib/runtime/plugin-provenance.js";
import { readFileSync, realpathSync } from "node:fs";
import { repository, addRun, treeDigest, git } from "./control-maintenance-fixtures.js";

const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));
const base = mkdtempSync(join(tmpdir(), "agdf-repository-startup-"));
try {
  const a = repository(base, "root A", { language: "de" }); addRun(a, "old", { version: 2 }); git(a, "init", "-q");
  const nested = join(a, "nested"); mkdirSync(nested);
  const b = repository(base, "root B"); addRun(b, "current", { sealed: true }); git(b, "init", "-q");
  const sotPath = join(b, ".agdf/control/SOT_REGISTRY.md");
  writeFileSync(sotPath, readFileSync(sotPath, "utf8") + "\n| Fixture domain | A.md | active |\n| Fixture domain | B.md | active |\n");
  // Keep the active Run warning separate from a repository with no active Runs.
  const c = repository(base, "root C"); git(c, "init", "-q");
  addRun(c, "gapped", { sealed: true, transform: text => text });
  const d = repository(base, "root D"); git(d, "init", "-q");
  const beforeA = treeDigest(a), beforeB = treeDigest(b), beforeC = treeDigest(c), beforeD = treeDigest(d);
  const source = await runControlMaintenance(a);
  const launch = { target: a, executable: process.execPath, validator: "/owned/runtime.js", env: {}, deadline: 1000, now: () => 0 };
  let calls = 0;
  const compact = inspectStartupCompatibility({ ...launch, run: (exe, argv, opts) => {
    calls++; assert.equal(exe, process.execPath); assert.deepEqual(argv, [launch.validator, "control-maintenance", "--dir", a, "--json"]);
    assert.equal(opts.stdio[0], "ignore"); assert.equal(opts.timeout, 1000);
    return { status: 2, stdout: JSON.stringify(source) };
  } });
  assert.equal(calls, 1); assert.equal(compact.status, "unsupported");
  for (const child of [{ status: 0, stdout: "broken" }, { status: 1, stdout: JSON.stringify(source) }, { status: 0, stdout: JSON.stringify({ ...source, target: b }) }, { status: null, error: new Error("timeout") }]) {
    assert.equal(inspectStartupCompatibility({ ...launch, run: () => child }).inspection_state, "unavailable");
  }
  assert.equal(inspectStartupCompatibility({ ...launch, deadline: 0, run: () => { throw new Error("must abstain"); } }).status, "unavailable");
  assert.equal(inspectStartupCompatibility({ ...launch, run: () => { throw new Error("spawn failed"); } }).status, "unavailable");
  const large = structuredClone(source);
  large.compatibility.runs = Array.from({ length: 2048 }, (_, index) => ({ ...source.compatibility.runs[0], run_id: `legacy-${index}` }));
  large.compatibility.diagnostics = [{ code: "$(touch /tmp/should-never-execute) `literal diagnostic`" }];
  large.counts.unsupported = 2048;
  const largeFacts = inspectStartupCompatibility({ ...launch, run: () => ({ status: 2, stdout: JSON.stringify(large) }) });
  assert.equal(largeFacts.counts.unsupported, 2048);
  assert.ok(Buffer.byteLength(JSON.stringify(largeFacts)) < 600);
  assert.doesNotMatch(JSON.stringify(largeFacts), /legacy-|touch|literal diagnostic/u);
  assert.equal(startupMaintenanceInvocation({ ...compact, status: "current" }, launch), null);
  for (const language of ["en", "de", "fr-CA"]) {
    const facts = { ...compact, invocation: startupMaintenanceInvocation(compact, { ...launch, language }) };
    const notice = renderStartupControlNotice(facts, { language });
    assert.ok(notice.includes(a) && notice.includes("control-maintenance") && !notice.includes("--guided"));
    assert.ok(Buffer.byteLength(notice) < 1600);
    assert.ok(!notice.includes("old: "));
  }
  const specialTarget = "/repo with ' quotes $() `data`";
  const special = { ...compact, target: specialTarget };
  special.invocation = startupMaintenanceInvocation(special, launch);
  assert.equal(special.invocation.argv[3], specialTarget);
  assert.ok(renderStartupControlNotice(special, { platform: "linux" }).includes(`'"'"'`));
  const windowsCopy = renderStartupControlNotice(special, { platform: "win32" });
  assert.ok(windowsCopy.includes("& '") && windowsCopy.includes("'' quotes"));

  const pluginRoot = resolve(repoRoot, "packages/cli/generated/plugins/agdf");
  const entrypoint = join(pluginRoot, "runtime/agdf-session-check.js");
  const data = join(base, "data"); mkdirSync(join(data, "runtime-checks"), { recursive: true });
  const definition = JSON.parse(readFileSync(join(pluginRoot, "meta/agdf-plugin.definition.json")));
  const manifest = JSON.parse(readFileSync(join(pluginRoot, "runtime/runtime-manifest.json")));
  const identity = runtimeCheckCapabilityIdentity({ capability: definition.automaticRuntimeChecks, surface: "codex",
    runtimeDigest: manifest.digest, sourceDigest: digestNormalizedPluginSource(pluginRoot, manifest.version), command: fixedRuntimeCheckCommand("codex", pluginRoot, process.platform) });
  const receipt = { schema_version: 1, owner: "create-agdf", capability_id: "automatic-runtime-checks", surface: "codex", requested_state: "enabled", capability_identity: identity };
  const launchHook = (cwd, requested = "enabled", capability = identity) => {
    writeFileSync(join(data, "runtime-checks/codex.json"), JSON.stringify({ ...receipt, requested_state: requested, capability_identity: capability }));
    const dataBefore = treeDigest(data);
    const child = spawnSync(process.execPath, [entrypoint], { cwd: b, input: JSON.stringify({ cwd }), encoding: "utf8", timeout: 15000,
      env: { ...process.env, AGDF_SURFACE: "codex", PLUGIN_ROOT: pluginRoot, CLAUDE_PLUGIN_ROOT: pluginRoot, AGDF_DATA_DIR: data } });
    assert.equal(child.status, 0, child.stderr);
    assert.equal(treeDigest(data), dataBefore, "startup reads consent without writing it or creating journals");
    const match = child.stdout.match(/AGDF runtime facts: (.+)/u);
    return match ? JSON.parse(match[1]) : null;
  };
  assert.equal(launchHook(nested, "manual"), null);
  assert.equal(launchHook(nested, "enabled", "stale"), null);
  const aFacts = launchHook(nested);
  assert.equal(aFacts.repository_control.target, realpathSync(a));
  assert.equal(aFacts.repository_control.status, "unsupported");
  assert.equal(aFacts.repository_control.counts.unsupported, 1);
  assert.ok(aFacts.repository_control.notice.includes("unterstützt"));
  assert.equal(aFacts.repository_control.invocation.argv[3], realpathSync(a));
  const bFacts = launchHook(b);
  assert.equal(bFacts.repository_control.target, realpathSync(b));
  assert.equal(bFacts.repository_control.status, "current");
  assert.equal(bFacts.automatic_check.status, "block", "blocked delivery readiness remains separate from current control compatibility");
  assert.equal(bFacts.repository_control.invocation, undefined);
  const cCheck = launchHook(c).automatic_check;
  assert.equal(cCheck.status, "warn", "current empty Run exposes its actual doctor warning separately from gate readiness");
  assert.ok(cCheck.findings > 0);
  const store = join(c, ".agdf/control/runs");
  renameSync(store, store + "-held");
  const missingStore = launchHook(c);
  assert.equal(missingStore.repository_control.status, "repair_required");
  assert.deepEqual(missingStore.automatic_check, { status: "unknown", findings: 0 }, "missing Run store is not idle");
  renameSync(store + "-held", store);
  assert.deepEqual(launchHook(c).automatic_check, cCheck, "restoring the store restores the original warning");
  assert.deepEqual(launchHook(d).automatic_check, { status: "no_active_runs", findings: 0 });
  const allowed = repository(base, "idle allowed"); git(allowed, "init", "-q");
  const config = join(allowed, ".agdf/control/config.json");
  writeFileSync(config, JSON.stringify({ ...JSON.parse(readFileSync(config, "utf8")), allow_no_active_runs: true }));
  assert.deepEqual(launchHook(allowed).automatic_check, { status: "no_active_runs", findings: 0 });
  for (const [root, expected] of [[d, "revise"], [allowed, "pass"]]) {
    const doctor = spawnSync(process.execPath, [join(pluginRoot, "runtime/agdf-local.js"), "doctor",
      "--all-active", "--json", "--dir", root], { encoding: "utf8", timeout: 15000 });
    const report = JSON.parse(doctor.stdout);
    assert.equal(report.status, expected, "the direct readiness policy is unchanged");
    assert.equal(report.empty_inventory.reason, "no_active_runs");
    assert.equal(report.summary.findings, 0);
    const control = { target: report.target_dir, inspection_state: "complete", status: "current" };
    const summarize = (changes) => summarizeStartupDoctor({ ...report, ...changes }, control);
    for (const status of ["absent", "unsupported", "repair_required", "unavailable"]) {
      assert.equal(summarizeStartupDoctor(report, { ...control, status }).status, "unknown");
    }
    assert.equal(summarizeStartupDoctor(report, { ...control, inspection_state: "unavailable" }).status, "unknown");
    const history = { ...report.inventory, counts: { ...report.inventory.counts, total: 1,
      lifecycle: { ...report.inventory.counts.lifecycle, completed: 1 } }, runs: [{ valid: true, lifecycle: "completed" }] };
    assert.equal(summarize({ inventory: history }).status, "no_active_runs", "completed history is not active");
    for (const changes of [
      { empty_inventory: undefined }, { empty_inventory: { ...report.empty_inventory, reason: "unknown" } },
      { empty_inventory: { ...report.empty_inventory, allow_no_active_runs: expected !== "pass" } },
      { target_dir: "another repository" }, { inventory: { ...report.inventory, state: "incomplete" } },
      { inventory: { ...report.inventory, active_count: 1 } }, { runs: [{ run_id: "active" }] },
      { inventory: { ...history, runs: [{ valid: true, lifecycle: "active" }] } },
      { summary: undefined }, { summary: { ...report.summary, warn: 1 } }, { findings: [{ severity: "warn" }] },
    ]) assert.equal(summarize(changes).status, expected, JSON.stringify(changes));
    assert.deepEqual(summarize({ summary: { ...report.summary, findings: 1 } }), { status: expected, findings: 1 });
    for (const status of ["block", "warn"]) assert.equal(summarize({ status }).status, status);
  }
  assert.equal(launchHook(base).repository_control, undefined);
  // OpenCode's adapter supplies an explicit child cwd and ignores stdin.
  const openCodeIdentity = runtimeCheckCapabilityIdentity({ capability: definition.automaticRuntimeChecks, surface: "opencode",
    runtimeDigest: manifest.digest, sourceDigest: digestNormalizedPluginSource(pluginRoot, manifest.version), command: fixedRuntimeCheckCommand("opencode", pluginRoot, process.platform) });
  writeFileSync(join(data, "runtime-checks/opencode.json"), JSON.stringify({ ...receipt, surface: "opencode", capability_identity: openCodeIdentity }));
  const openCode = spawnSync(process.execPath, [entrypoint], { cwd: nested, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 15000,
    env: { ...process.env, AGDF_SURFACE: "opencode", PLUGIN_ROOT: pluginRoot, AGDF_DATA_DIR: data } });
  assert.equal(openCode.status, 0, openCode.stderr);
  const openCodeFacts = JSON.parse(openCode.stdout.match(/AGDF runtime facts: (.+)/u)[1]);
  assert.equal(openCodeFacts.repository_control.target, realpathSync(a));
  assert.equal(openCodeFacts.repository_control.status, "unsupported");
  // Doctor and compatibility inspection share one startup deadline: a slow doctor must not starve the inspection.
  // The stub doctor only reports pass after it has observed the inspection while it was still running itself.
  const concurrentRoot = join(base, "concurrent plugin");
  cpSync(join(pluginRoot, "runtime"), join(concurrentRoot, "runtime"), { recursive: true });
  writeFileSync(join(concurrentRoot, "package.json"), JSON.stringify({ type: "module" }));
  const inspected = join(base, "inspection-started");
  const maintenanceReport = join(base, "maintenance-report.json");
  writeFileSync(maintenanceReport, JSON.stringify(await runControlMaintenance(realpathSync(a))));
  writeFileSync(join(concurrentRoot, "runtime/agdf-local.js"), `import { existsSync, readFileSync, writeFileSync } from "node:fs";
const { AGDF_TEST_INSPECTED: inspected, AGDF_TEST_MAINTENANCE_REPORT: report } = process.env;
if (process.argv[2] === "control-maintenance") {
  writeFileSync(inspected, "");
  process.stdout.write(readFileSync(report, "utf8"));
  process.exitCode = 2;
} else if (process.argv[2] === "doctor") {
  const until = Date.now() + 5000;
  while (!existsSync(inspected) && Date.now() < until) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
  process.stdout.write(JSON.stringify({ status: existsSync(inspected) ? "pass" : "block", summary: { findings: 0 } }));
}
`);
  const concurrent = spawnSync(process.execPath, [join(concurrentRoot, "runtime/agdf-session-check.js")], { cwd: b,
    input: JSON.stringify({ cwd: nested }), encoding: "utf8", timeout: 15000,
    env: { ...process.env, AGDF_SURFACE: "claude", CLAUDE_PLUGIN_ROOT: concurrentRoot, AGDF_DATA_DIR: data,
      AGDF_TEST_INSPECTED: inspected, AGDF_TEST_MAINTENANCE_REPORT: maintenanceReport } });
  assert.equal(concurrent.status, 0, concurrent.stderr);
  const concurrentFacts = JSON.parse(concurrent.stdout.match(/AGDF runtime facts: (.+)/u)[1]);
  assert.equal(concurrentFacts.automatic_check.status, "pass", "doctor runs beside the compatibility inspection");
  assert.equal(concurrentFacts.repository_control.inspection_state, "complete");
  assert.equal(concurrentFacts.repository_control.status, "unsupported");
  assert.equal(treeDigest(a), beforeA); assert.equal(treeDigest(b), beforeB);
  assert.equal(treeDigest(c), beforeC); assert.equal(treeDigest(d), beforeD);
  console.log("Repository control bounded startup, consent and reentry tests passed.");
} finally { rmSync(base, { recursive: true, force: true }); }
