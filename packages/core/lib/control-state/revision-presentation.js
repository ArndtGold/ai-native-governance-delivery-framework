import { canonicalJson, digest } from './approval-command-contract.js';
import { previewSourceRevision } from './run-revision.js';
import { resolveArtifactPresentationLanguages } from '../resources/context.js';
import { currentControlReadView, withControlReadMemo, withControlReadView } from '../control-read/fs.js';
import { join } from 'node:path';
import { parseControlState } from './run-state-document.js';
import { evaluateUrContentReadiness } from '../control-evaluation/ur-readiness.js';
import { evaluatePrdReadiness } from '../control-evaluation/prd-readiness.js';
import { evaluateSdReadiness } from '../control-evaluation/sd-readiness.js';
import { evaluateSdTraceability, evaluateTpTraceability } from '../control-evaluation/traceability-readiness.js';
import { evaluateApprovalSummaryReadiness, renderApprovalSummaryIssue } from './run-presentation-render.js';
import { closeOpenFence, markdownFilePath } from './presentation-markdown.js';
import { previewForState } from './preview-review.js';
import { previewSnapshotBinding } from './preview-snapshot.js';
import { runControlPath } from './run-identity.js';
import { canonicalRunText } from './run-text.js';

function inspectCandidate(root, run, base, candidate, language) {
  const gate = base.type, languages = resolveArtifactPresentationLanguages(root, language);
  const state = { ...parseControlState(run.content), run_id: run.meta.run_id };
  // Use the ordinary gate readers against the proposed source. The published
  // file must still be the approved predecessor throughout the decision.
  return withControlReadMemo(() => {
    const original = currentControlReadView(), path = join(root, base.path);
    return withControlReadView({ ...original, readFileSync(file, encoding) {
      return file === path ? encoding ? candidate.content : Buffer.from(candidate.content) : original.readFileSync(file, encoding);
    } }, () => {
      let checks;
      if (gate === 'UR') checks = [evaluateUrContentReadiness(candidate.content, { languages, path: base.path })];
      else if (gate === 'PRD') checks = [evaluatePrdReadiness(root, state, { presentationLanguage: language })];
      else checks = [evaluateApprovalSummaryReadiness(gate, candidate.content, languages, { path: base.path }),
        ...(gate === 'SD' ? [evaluateSdReadiness(root,state),evaluateSdTraceability(root,state)] : [evaluateTpTraceability(root,state)])];
      const failed = checks.find(result => !result.ready);
      if (failed) {
        const recovery = failed.reason && failed.required_heading
          ? renderApprovalSummaryIssue(failed, { path: base.path, presentationLanguage: language })
          : (failed.open_decisions ?? failed.open_items ?? []).join('\n');
        // The path is the one of the approved document, which stays as it is.
        throw Object.assign(Error('revision_candidate_not_ready'), recovery && { recovery: labels[language.startsWith('de') ? 'de' : 'en'].proposed + ' · ' + gate + '\n' + recovery });
      }
      return { languages, preview: gate === 'PRD' ? previewForState(root,state) : null };
    });
  });
}

const labels = {
  de: { version: 'Fassung', proposed: 'Vorgeschlagene Fassung', current: 'Derzeit freigegeben', changes: 'Änderungen',
    before: 'Bisher', after: 'Vorschlag', lines: 'Zeilen', consequences: 'Folgen der Freigabe',
    documents: 'Erneut zu bearbeitende Dokumente', evidence: 'Erneut zu prüfende Nachweise', none: 'Keine',
    reviewed: 'Vorab abgeschlossene Prüfungen', later: 'Prüfungen nach der Freigabe', reason: 'Änderungsgrund',
    review: 'Die bisherige Freigabe gilt bis zur Entscheidung über diese Fassung.' },
  en: { version: 'Version', proposed: 'Proposed version', current: 'Currently approved', changes: 'Changes',
    before: 'Previous', after: 'Proposed', lines: 'lines', consequences: 'Effects of approval',
    documents: 'Documents to revisit', evidence: 'Evidence to reassess', none: 'None',
    reviewed: 'Completed prerequisite reviews', later: 'Reviews after approval', reason: 'Reason for revision',
    review: 'The previous approval is effective until a decision is made on this version.' },
};

// First line of a revised version. It still names gate and version when the
// record beside the stored document is damaged or only this line survives.
const HEADING = new RegExp('^# (UR|PRD|SD|TP) · (?:' + Object.values(labels).map(row => row.version).join('|') + ') ([1-9][0-9]{0,5})[ \\t]*(?:\\r|\\n|$)', 'u');
export function revisionHeading(text) {
  const heading = HEADING.exec(text);
  return heading && { gate: heading[1], document_version: Number(heading[2]) };
}

// This renders the same exact, server-reviewed material used for a later
// decision. Candidate content is never reconstructed from a summary or diff.
export function buildRevisionPresentation(root, input, run, ordinal) {
  const proposal = input.candidateRevision;
  const checked = previewSourceRevision(root, { ...proposal, commandContext: { kind: 'source_revision.preview' } });
  if (checked.outcome !== 'preview') throw Object.assign(Error(checked.reason ?? 'revision_candidate_unavailable'),
    checked.recovery && { recovery: checked.recovery });
  if (checked.preview_digest !== proposal.previewDigest) throw Error('revision_preview_stale');
  const review = checked.revision_review;
  if (!review.prerequisites_complete) throw Error('revision_reviews_pending');
  const { candidate, effective_source: base } = review;
  const position = ordinal(base.document_version, candidate.content_digest);
  const language = input.language ?? 'en';
  const t = labels[language.split('-')[0]] ?? labels.en;
  const { languages, preview } = inspectCandidate(root, run, base, candidate, language);
  const gate = input.gate;
  const proposed = gate + ' · ' + t.version + ' ' + position.document_version;
  const summary = '# ' + proposed + '\n\n' + t.current + ' · ' + gate + ' · ' + (base.document_version ?? base.digest.slice(7, 19)) + '\n\n' + t.review;
  const list = rows => rows.length ? rows.join(', ') : t.none;
  const proposedLines = canonicalRunText(candidate.content).split('\n');
  function showLines(label, start, lines, marker) {
    if (!lines.length) return '';
    const range = lines.length === 1 ? String(start) : start + '–' + (start + lines.length - 1);
    // The diff marker preserves indentation and keeps source fences inside the code block.
    return label + ' · ' + t.lines + ' ' + range + '\n\n```diff\n'
      + lines.map(line => marker + line).join('\n') + '\n```';
  }
  const changes = candidate.changes.map(change => {
    const start = change.proposed_line - 1;
    return [showLines(t.before, change.previous_line, change.removed, '-'),
      showLines(t.after, change.proposed_line, proposedLines.slice(start, start + change.proposed_line_count), '+')]
      .filter(Boolean).join('\n\n');
  });
  // An unclosed code block of one section must not swallow the next sections.
  const text = [summary, '## ' + t.reason, closeOpenFence(checked.reason), closeOpenFence(checked.intended_change),
    '## ' + t.proposed, closeOpenFence(candidate.content), '## ' + t.changes, changes.join('\n\n') || t.none,
    '## ' + t.consequences, t.documents + ' · ' + list(review.affected_documents.map(row => row.type + (row.document_version ? ' (' + t.version + ' ' + row.document_version + ')' : ''))),
    t.evidence + ' · ' + list(review.affected_evidence.map(row => row.type + ' (' + row.path + ')')),
    t.reviewed + ' · ' + list(review.prerequisite_reviews.map(row => row.type)),
    t.later + ' · ' + list(review.required_after_decision),
    ...(preview ? ['[' + (t === labels.de ? 'Geprüfte Vorschau öffnen' : 'Open checked preview') + '](<' +
      markdownFilePath(join(root,runControlPath(input.runId,'presentations/' + input.presentationId + '.preview.html'))) + '>)'] : [])].join('\n\n');
  const capsule = canonicalJson({ ...proposal, proposalMaterial: proposal.proposalMaterial ?? null });
  const revision = { proposal_id: proposal.operationId, review_digest: checked.preview_digest, base_digest: base.digest,
    content_digest: candidate.content_digest, source_digest: candidate.digest, bundle_digest: digest(capsule), ...position };
  return { run_id: input.runId, revision_id: input.revisionId, gate, content_digest: run.meta.content_seal,
    artefact_digest: candidate.content_digest, summary_digest: digest(summary), presentation_language: language, presentation_digest: digest(text),
    document_content: text, document_language: languages.artifact_language, document_digest: digest(text),
    ...(preview && { preview_review: previewSnapshotBinding(preview,input.runId,input.presentationId), preview_content: preview }),
    document_bytes: Buffer.byteLength(text), candidate_revision: revision, capsule, text, summary, companion_text: summary };
}
