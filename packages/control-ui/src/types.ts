export type Availability = 'available' | 'empty' | 'partial' | 'invalid' | 'missing' | 'unsupported' | 'blocked' | 'stale' | 'error';
export interface Target { target_id: string; display_path: string }
export interface ActivityScope { target_id: string; run_id: string; revision_id: string; gate: string }
export interface CompanionActivity extends ActivityScope { expires_at: number }
export interface CompanionEvent {
  id: string; at: string | null; run_id?: string | null; revision_id?: string; kind: string; gate: string | null; reason: string | null;
  document_version?: number; required_reviews?: string[]; effective_document_version?: number; source_revision?: boolean;
}
export interface CompanionObservation {
  delivered_material_version?: string;
  run_id?: string; revision_id?: string; activity?: CompanionActivity; liveness?: 'unknown';
  events?: { state: 'available' | 'unavailable'; items: CompanionEvent[] };
}
export interface Envelope<T> { schema_version: '2'; target: Target; snapshot_id: string | null; observed_as_of: string | null; source_digest: string | null; state: Availability; code: string | null; retryable: boolean; data: T | null; companion_observation?: CompanionObservation }
export interface Run { run_id: string; valid: boolean; lifecycle: string | null; revision_id: string | null; objective: string | null; title: string; source_path: string; status: string | null; current_gate: string | null; code: string | null;
  attention?: { blocking_reason: string; missing_approval: string; missing_evidence_count: number } }
export interface WorkEntry { section: string; key: string; original_key: string; title: string; title_source?: 'objective' | 'run_id' | 'ur'; stored_status: string; scope: string;
  objective?: string | null; last_activity?: { at: string | null; source: string; precision: string | null }; seal?: 'valid' | 'invalid' | 'unsealed' | 'unconfirmed';
  lifecycle?: 'active' | 'completed' | 'superseded' | 'abandoned' | null; attention_code?: 'decision_required' | 'clarification_required' | 'blocked' | 'in_progress' | 'unclear' | 'none';
  kind: 'planned' | 'run' | 'archive'; identity: string; source: { path: string; digest: string | null }; coverage?: string; handoff_ready?: boolean; actions?: string[];
  priority: string | null; stored_next_step: string; source_links: string; current_spec: string | null; selectable: boolean; row_id?: string }
export interface WorkSummary { kind: string; phase: string; qa_outcome: string; lifecycle: string; recorded_approvals: string[];
  decisive_obligation: null | { id: string; routing_target: string; action: string; source_path: string };
  open_obligation_count: number; display_action: string; sources: { path: string; digest: string; state: string }[];
  limitations: string[]; authorizes: false }
export interface Inventory { kind: 'work'; layout: 'run-folders-v1'; entries: WorkEntry[]; diagnostics: Diagnostic[]; source_path: string; content_digest: string;
  counts: Record<string, number>; file_count: number; byte_count: number; removed_run_id?: string }
export interface PlannedDocument { kind: 'planned'; entry: { plan_id: string; title: string; priority: string; path: string; digest: string; content: string; readiness: { ready: boolean }; authorizes: false } }
export interface RunInventoryEntry { run_id: string; valid: boolean; selectable: boolean; lifecycle: string | null; title: string; title_source: string;
  attention: { code: string; label: string }; basis: string; next_action: string | null; path: string; revision_id: string | null;
  last_activity: { at: string | null; source: string; precision: string | null }; findings: Diagnostic[] }
export interface RunInventory { kind: 'runs'; authorizes: false; state: 'complete' | 'incomplete' | 'absent'; runs: RunInventoryEntry[];
  counts: { total: number; lifecycle: Record<string, number>; attention: Record<string, number> }; diagnostics: Diagnostic[];
  source_path: string; file_count: number; byte_count: number; removed_run_id?: string }
export type OverviewInventory = Inventory | RunInventory;
export type ReadingScope = OverviewInventory | { kind: 'run'; run: Detail | null; requested_run_id?: string }
  | { kind: 'document'; run: Detail; document: DocumentData | null }
  | { kind: 'context'; run: Detail; document: DocumentData | null; context: GraphData };
export interface Resource { resource_id: string; run_id: string; type: string; path: string | null; registered_reference: string; status: string }
export interface EvidenceAssociation { step: string | null; path: string | null; reason: string; available: boolean | null }
// History of a superseded or abandoned Run, projected by Core from its sealed closure receipt.
export interface RunClosure { outcome: 'superseded' | 'abandoned'; reason: string | null; successor: { kind: 'run' | 'reference'; value: string; verified: boolean } | null;
  confirmed_by: { name: string | null; email: string | null; statement: 'cooperative' } | { statement: 'unknown' } | null; closed_at: string | null;
  operation_id: string | null; receipt: 'recorded' | 'unavailable'; authorizes: false }
export interface NextOperation { type: string; operation_key: string; actor: 'agent' | 'human'; effect: string; gate: string; skill_id?: string }
export interface CompanionFigure { mood: string; reason: { key: string; gate?: string; decision?: string; reason?: string } }
export interface CompanionStatus { route: string; path: { gate: string; status: 'fulfilled' | 'current' | 'open' | 'blocked' }[];
  next_text: string; blocking_text: string; goal?: string; decision_material_version?: string;
  uat_presentation?: { resource_id: string; content_digest: string }; closeout_report?: { resource_id: string; content_digest: string };
  finding?: { resource_id: string; content_digest: string } }
export interface Detail { run_id: string; title?: string; title_source?: 'ur' | 'objective' | 'run_id'; revision_id: string | null; lifecycle: string | null; objective?: string | null; resources: Resource[]; diagnostics?: Diagnostic[];
  // The newest receipt time of the run, for the companion card's rule on uncertain outcomes.
  last_activity?: string | null;
  active_run_ids?: string[];
  figure?: CompanionFigure;
  companion?: CompanionStatus;
  closure?: RunClosure | null;
  evidence_applicability?: Record<'current' | 'superseded' | 'applicability_unknown', EvidenceAssociation[]>;
  document_states?: DocumentState[];
  draft_check?: DraftCheckData;
  work_summary?: WorkSummary | null;
  evaluation?: { status: string; current_gate: string; blocking_reason: string; missing_approval: string; next_allowed_action: string; next_action_de: string | null; doctor_status: string; quality_outlook: string;
    control_assessment?: { state: 'open' | 'blocked' | 'unconfirmed' | 'completed' | 'ended'; authorizes: false };
    next_operation?: NextOperation | null;
    completion?: { status: 'pending' | 'completed' | 'unconfirmed' | 'superseded' | 'abandoned'; gate: string; fulfilled: boolean; vcs_handoff?: string };
    diagnostics: Diagnostic[]; approvals: { gate: string; status: string; evidence: string }[]; missing_evidence: unknown[]; git_evidence: string };
  persisted?: { current_gate: string; next_allowed_action: string; decision: string; artefacts: unknown[] } }
export interface Diagnostic { code: string; message?: string; path?: string; next_step?: string; severity?: string; section?: string; key?: string | null }
export interface DraftCheckData {
  source: { run_id: string; gate: string; revision_id: string; artifact_path: string | null; artifact_digest: string | null; available: boolean; reason: string | null };
  display: { state: 'unchecked' | 'passed' | 'corrections_required' | 'unavailable'; reason: string | null; recovery: 'check' | 'authoring' | 'reload'; findings?: Diagnostic[] };
  result: null | { run_id: string; gate: string; expected_revision_id: string; revision_id: string | null; artifact_path: string; artifact_digest: string | null;
    ready: boolean; readiness_scope: 'authoring_checks'; authorizes: false; semantic_review_required: true; registration_required: true; presentation_required: true;
    checks: { name: string; ready: boolean; [key: string]: unknown }[]; diagnostics: Diagnostic[]; next_action: string; readiness_details?: Record<string, unknown>; current_gate?: string; blocking_reason?: string };
}
export interface DocumentState {
  document_version?: number;
  schema_version: '1'; resource_id: string; run_id: string; revision_id: string; type: string; registered_reference: string;
  source_state: 'available' | 'missing' | 'blocked' | 'unsupported' | 'unavailable'; content_digest: string | null;
  state: 'approved' | 'draft' | 'draft_checked' | 'revision_required' | 'check_unavailable' | 'approval_unconfirmed' | 'unavailable';
  version_kind: 'approved' | 'draft' | 'current' | 'unavailable'; reason: string | null;
  recorded_approval: { status: 'approved'; evidence: string } | null;
  check: (DraftCheckData & { content_digest: string }) | null; authorizes: false;
}
export interface CockpitSummary { state: 'available'; gate: string; items: {label: string; text: string}[]; markdown: string; authorizes: false; run_id: string; resource_id: string; revision_id: string; content_digest: string }
export interface DocumentData { resource: Resource; format?: string; content?: string; content_digest?: string; links?: Record<string, string>; reason?: string; document_state?: DocumentState; cockpit_summary?: CockpitSummary }
export interface Route { view: 'overview' | 'detail' | 'document'; runId?: string; resourceId?: string; resourcePath?: string }
export interface GraphReference { resource_id: string; run_id: string; origin: string; path: string; node_id: string | null;
  graph_digest: string | null; content_digest: string | null; content: string | null;
  state: 'available' | 'unresolved' | 'missing' | 'blocked' | 'unsupported'; code: string | null }
export interface GraphData { run_id: string; references: GraphReference[] }
export interface ContextPacket { schema_version: '1'; target: Target; run_id: string; revision_id: string; snapshot_id: string;
  source_digest: string; observed_as_of: string; prepared_at: string; context_id: string; generation: number;
  artefact: DocumentData; graph_nodes: GraphReference[];
  included: { resource_id: string; path?: string; node_id?: string | null; origin?: string }[];
  excluded: { resource_id: string; node_id: string | null; origin: string; state: string; code: string | null; reason: string }[];
  authorizes: false }

export interface ArchiveData { kind: 'archive'; entry: { id: string; title: string; entry_kind: 'run' | 'artefacts' | 'project'; recorded_lifecycle: string | null; recorded_gate: string | null; source_control_version: string | null;
  recorded_approvals: { gate: string; status: string; evidence: string }[]; authorizes: false;
  resources: { resource_id: string; original_path: string; path: string; digest: string; bytes: number }[] };
  document: null | { resource_id: string; available: boolean; path: string; digest: string; bytes: number; content?: string; reason?: string } }
