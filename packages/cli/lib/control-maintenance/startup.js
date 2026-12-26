import { spawnSync } from "node:child_process";
import { assertMaintenanceResult } from "#agdf-core/control-maintenance/contract.js";

// Doctor evaluates delivery readiness. Startup can show the more specific idle
// reason only when the policy result and the actual inventory agree.
export function summarizeStartupDoctor(report, control) {
  const { empty_inventory: empty, inventory, summary, status } = report;
  const idle = empty?.reason === "no_active_runs" && report.target_dir === control.target
    && ((status === "revise" && empty.allow_no_active_runs === false)
      || (status === "pass" && empty.allow_no_active_runs === true))
    && inventory?.state === "complete" && inventory.active_count === 0
    && inventory.counts?.lifecycle?.active === 0 && inventory.counts.lifecycle.invalid === 0
    && Array.isArray(inventory.runs) && inventory.runs.length === inventory.counts.total
    && inventory.runs.every(run => run?.valid === true && ["completed", "superseded", "abandoned"].includes(run.lifecycle))
    && Array.isArray(report.runs) && report.runs.length === 0
    && Array.isArray(report.findings) && report.findings.length === 0
    && summary?.findings === 0 && summary.block === 0 && summary.revise === 0 && summary.warn === 0;
  if (idle) {
    // A missing Run store also produces an empty selection. Only the separate
    // compatibility inspection confirms that the store is present and usable.
    const current = control.inspection_state === "complete" && control.status === "current";
    return { status: current ? empty.reason : "unknown", findings: 0 };
  }
  const findings = summary?.findings ?? report.reports?.reduce((sum, item) => sum + (item.summary?.findings ?? 0), 0) ?? 0;
  return {
    status: ["pass", "warn", "revise", "block"].includes(status) ? status : "unknown",
    findings: Number.isSafeInteger(findings) && findings >= 0 ? Math.min(findings, 999999) : 0,
  };
}

// Read through the fixed, identity-checked validator. Never execute report/diagnostic text.
export function inspectStartupCompatibility({ target, executable, validator, env, deadline, run = spawnSync, now = Date.now }) {
  const unavailable = { target, inspection_state: "unavailable", status: "unavailable", counts: null, authorizes: false };
  const timeout = deadline - now();
  if (timeout <= 0) return unavailable;
  try {
    const child = run(executable, [validator, "control-maintenance", "--dir", target, "--json"], {
      cwd: target, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
      timeout, maxBuffer: 1024 * 1024,
    });
    if (child.error || ![0, 2].includes(child.status)) return unavailable;
    const report = assertMaintenanceResult(JSON.parse(child.stdout), target);
    if (report.operation !== "inspect" || report.inspection_state !== "complete"
        || report.maintenance_outcome !== "not_started" || report.compatibility.changes.length || report.compatibility.repair) return unavailable;
    return { target, inspection_state: "complete", status: report.compatibility.status, counts: report.counts, authorizes: false };
  } catch { return unavailable; }
}

export function startupMaintenanceInvocation(facts, { executable, validator, language = "en" }) {
  if (!["unsupported", "repair_required", "unavailable"].includes(facts.status)) return null;
  return { executable, argv: [validator, "control-maintenance", "--dir", facts.target, "--language", language], authorizes: false };
}
