// Shared read-only selection policy for CLI and MCP; evaluation never writes control state.

export const ARTIFACT_READINESS_GATES = Object.freeze(['UR', 'PRD', 'SD', 'TP']);
export const UR_REVIEW = 'ur-review-context';
export const CONTROL_INSPECT_OPERATIONS = Object.freeze(["doctor", "gate-check", "delivery-map", "contract", "artifact-readiness", "authoring-inputs", "operation-contract", "operation-status", "native-qualification", "presentation-document", "presentation-preview", "runtime-generations", "project-state", "inventory", "planned-inventory", "planned-entry", UR_REVIEW]);
export const CLOSEOUT_AUTHORING_SCOPE = 'delivery-closeout';

export function isCompletedStructuredCloseout(control, mode) {
  return control.current_gate === 'OR' && control.completion?.fulfilled === true
    && ['structured_delivery', 'structured_slice'].includes(mode);
}
export const ALL_ACTIVE_OPERATIONS = Object.freeze(["doctor", "delivery-map"]);
export const VARIANT_OPERATION = "gate-check";
export const MODULE_OPERATION = "contract";
export const INVENTORY_OPERATION = "inventory";
export const GATE_CHECK_VARIANTS = Object.freeze(["status-card", "approval-envelope"]);

export class ReadSelectionError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ReadSelectionError";
    this.field = field;
  }
}

// `operation` is the CLI command name or the MCP operation. Rules apply to every command so that a
// write command carrying a read-only flag is rejected exactly as before the extraction.
export function validateReadSelection({ operation, allActive = false, contractModule, variant, runId, allowContractIndex = false } = {}) {
  // The inventory always lists every run; a run selection would silently narrow it.
  if (runId && [INVENTORY_OPERATION, 'planned-inventory', 'planned-entry'].includes(operation)) {
    throw new ReadSelectionError("run_id", "--run is not supported by inventory; it lists every run");
  }
  if (allActive && !ALL_ACTIVE_OPERATIONS.includes(operation)) {
    throw new ReadSelectionError("all_active", "--all-active is supported only by doctor and delivery-map");
  }
  if (contractModule !== undefined && ![MODULE_OPERATION, 'operation-contract', 'operation-status'].includes(operation)) {
    throw new ReadSelectionError("module", "--module is supported only by contract");
  }
  if ((operation === MODULE_OPERATION && !allowContractIndex || ['operation-contract', 'operation-status'].includes(operation)) && !contractModule) {
    throw new ReadSelectionError("module", "contract requires --module");
  }
  if (variant !== undefined && operation !== VARIANT_OPERATION) {
    throw new ReadSelectionError("variant", "--status-card and --approval-envelope are supported only by gate-check");
  }
  if (variant !== undefined && !GATE_CHECK_VARIANTS.includes(variant)) {
    throw new ReadSelectionError("variant", `gate-check variant must be one of ${GATE_CHECK_VARIANTS.join(", ")}`);
  }
}
