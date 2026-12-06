// Both Codex surfaces use the locale of the displayed operation.
export function companionEventLabel(event, pack) {
  const messages = pack.companion.events;
  const reviewed = event.kind === 'revision_review_required' && Array.isArray(event.required_reviews) && event.required_reviews.length;
  const key = event.source_revision && ['approval_requested','approval_recorded'].includes(event.kind) ? 'revision_' + event.kind : event.kind;
  const template = reviewed ? messages.revision_checks_pending : messages[key];
  if (typeof template !== 'string') return '';
  const values = { gate: pack.gateTitles[event.gate] ?? event.gate ?? '', reason: event.reason ?? '' };
  if (reviewed) values.checks = event.required_reviews.map(type => messages[type] ?? type).join(', ');
  const text = template.replace(/\{(gate|reason|checks)\}/gu, (_, name) => values[name]);
  if (event.kind === 'revision_review_required' && Number.isSafeInteger(event.effective_document_version) && event.effective_document_version > 0)
    return messages.effective_version.replace(/\{(text|version)\}/gu, (_, name) => name === 'text' ? text : String(event.effective_document_version));
  return Number.isSafeInteger(event.document_version) && event.document_version > 0
    ? messages.versioned.replace(/\{(text|version)\}/gu, (_, name) => name === 'text' ? text : String(event.document_version))
    : text;
}
