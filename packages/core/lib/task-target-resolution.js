import { existsSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, relative, sep } from "node:path";
import { resolveRepositoryContextByMarker } from "./repository-context-reader.js";

export const TASK_TARGET_SOURCES = Object.freeze(["explicit_target", "continued_target", "current_repository"]);

export const TASK_TARGET_UNRESOLVED_REASONS = Object.freeze(["multiple_plausible_targets", "target_content_mismatch", "target_unavailable", "no_reliable_target", "target_source_invalid", "working_directory_invalid", "continued_target_changed", "target_path_relative", "target_not_in_repository", "current_repository_root_required", "current_repository_context_mismatch"]);

const TARGET_SOURCES = new Set(TASK_TARGET_SOURCES);

export class TaskTargetInputError extends Error {
  constructor(field, message, { allowedValues = [] } = {}) {
    super(message);
    this.name = "TaskTargetInputError";
    this.field = field;
    this.allowedValues = Object.freeze([...allowedValues]);
  }
}

export function normalizeTaskTargetSource(value, { allowEmpty = true } = {}) {
  const targetSource = String(value ?? "").trim();
  if (!targetSource && allowEmpty) return "";
  if (!TARGET_SOURCES.has(targetSource)) {
    throw new TaskTargetInputError(
      "target_source",
      `target_source must be one of: ${TASK_TARGET_SOURCES.join(", ")}`,
      { allowedValues: TASK_TARGET_SOURCES },
    );
  }
  return targetSource;
}

function canonicalPath(path) {
  try { return realpathSync(path); } catch { return null; }
}

function canonicalDirectory(path) {
  const canonical = canonicalPath(path);
  try { return canonical && statSync(canonical).isDirectory() ? canonical : ""; } catch { return ""; }
}

function isInside(root, candidate) {
  const path = relative(root, candidate);
  return path === "" || (path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path));
}

function unresolved(reasonCode, { workingDirectory, evidenceSources = [], targetSource = "", nextAction, inputError = null }) {
  return Object.freeze({
    schema_version: "1",
    resolution_state: "unresolved",
    reason_code: reasonCode,
    primary_target: "",
    evidence_sources: Object.freeze([...evidenceSources]),
    working_directory: workingDirectory,
    governance_target: "",
    target_source: targetSource,
    target_changed: false,
    next_action: nextAction,
    authorizes: false,
    ...(inputError ? { input_error: Object.freeze(inputError) } : {}),
  });
}

function repositoryRoot(target, resolveRepositoryContext) {
  const start = statSync(target).isDirectory() ? target : dirname(target);
  const context = resolveRepositoryContext(start);
  const root = context.context_state === "repository_bound" ? context.repository_root : null;
  return root && isInside(root, target) ? root : null;
}

export function resolveTaskTarget(input = {}, dependencies = {}) {
  const resolveRepositoryContext = dependencies.resolveRepositoryContext ?? resolveRepositoryContextByMarker;
  const rawWorkingDirectory = String(input.workingDirectory ?? "").trim();
  const workingDirectory = isAbsolute(rawWorkingDirectory) && existsSync(rawWorkingDirectory)
    ? canonicalDirectory(rawWorkingDirectory)
    : "";
  const evidenceSources = Array.isArray(input.evidenceSources)
    ? input.evidenceSources.map((item) => String(item ?? "").trim()).filter(Boolean)
    : [];
  const candidates = Array.isArray(input.candidates)
    ? [...new Set(input.candidates.map((item) => String(item ?? "").trim()).filter(Boolean))]
    : [];
  const targetSource = String(input.targetSource ?? "").trim();
  const rawTarget = String(input.primaryTarget ?? "").trim();

  let normalizedTargetSource;
  try {
    normalizedTargetSource = normalizeTaskTargetSource(targetSource);
  } catch (error) {
    if (!(error instanceof TaskTargetInputError)) throw error;
    return unresolved("target_source_invalid", {
      workingDirectory: workingDirectory || rawWorkingDirectory || "unavailable",
      evidenceSources,
      nextAction: "Use one allowed target_source value and retry target-check.",
      inputError: {
        field: error.field,
        allowed_values: error.allowedValues,
      },
    });
  }

  if (!workingDirectory) {
    return unresolved("working_directory_invalid", {
      workingDirectory: rawWorkingDirectory || "unavailable",
      evidenceSources,
      targetSource: normalizedTargetSource,
      nextAction: "Provide an absolute accessible working directory as execution context.",
    });
  }
  if (candidates.length > 1 || (candidates.length === 1 && rawTarget && candidates[0] !== rawTarget)) {
    return unresolved("multiple_plausible_targets", {
      workingDirectory,
      evidenceSources: [...evidenceSources, ...candidates],
      targetSource: normalizedTargetSource,
      nextAction: "Select exactly one primary task target.",
    });
  }
  if (!normalizedTargetSource || !rawTarget) {
    return unresolved("no_reliable_target", {
      workingDirectory,
      evidenceSources,
      targetSource: normalizedTargetSource,
      nextAction: "Name one task target and classify it as explicit_target, continued_target or current_repository.",
    });
  }
  if (targetSource === "continued_target" && input.targetChanged === true) {
    return unresolved("continued_target_changed", {
      workingDirectory,
      evidenceSources,
      targetSource: normalizedTargetSource,
      nextAction: "Classify a replaced target as explicit_target, not continued_target.",
    });
  }
  if (!isAbsolute(rawTarget)) {
    return unresolved("target_path_relative", {
      workingDirectory,
      evidenceSources,
      targetSource: normalizedTargetSource,
      nextAction: "Provide one absolute target path that agrees with the selected target source.",
    });
  }
  if (!existsSync(rawTarget)) {
    return unresolved("target_unavailable", {
      workingDirectory,
      evidenceSources,
      targetSource: normalizedTargetSource,
      nextAction: "Make the named target available and retry target-check.",
    });
  }

  const primaryTarget = canonicalPath(rawTarget);
  if (!primaryTarget) {
    return unresolved("target_unavailable", {
      workingDirectory,
      evidenceSources,
      targetSource: normalizedTargetSource,
      nextAction: "Make the named target readable and retry target-check.",
    });
  }
  const governanceTarget = repositoryRoot(primaryTarget, resolveRepositoryContext);
  if (!governanceTarget) {
    return unresolved("target_not_in_repository", {
      workingDirectory,
      evidenceSources,
      targetSource: normalizedTargetSource,
      nextAction: "The project could not be verified. Check the target path and its Git repository, then retry target-check.",
    });
  }
  if (targetSource === "current_repository" && primaryTarget !== governanceTarget) {
    return unresolved("current_repository_root_required", {
      workingDirectory,
      evidenceSources,
      targetSource: normalizedTargetSource,
      nextAction: "For current_repository, provide the verified repository root as the primary target.",
    });
  }
  if (targetSource === "current_repository") {
    const workingContext = resolveRepositoryContext(workingDirectory);
    if (workingContext.context_state !== "repository_bound" || workingContext.repository_root !== governanceTarget) {
      return unresolved("current_repository_context_mismatch", {
        workingDirectory,
        evidenceSources,
        targetSource: normalizedTargetSource,
        nextAction: "Use current_repository only when the execution context is inside that verified repository.",
      });
    }
  }

  return Object.freeze({
    schema_version: "1",
    resolution_state: "resolved",
    reason_code: targetSource === "continued_target" ? "continued_target" : "explicit_target",
    primary_target: primaryTarget,
    evidence_sources: Object.freeze(evidenceSources),
    working_directory: workingDirectory,
    governance_target: governanceTarget,
    target_source: targetSource,
    target_changed: input.targetChanged === true,
    next_action: "",
    authorizes: false,
  });
}
