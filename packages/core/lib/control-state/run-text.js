// Pure text normalization shared by source and seal readers; preserves the existing byte semantics.
export function normalizeLineEndings(content) {
  return content.replace(/\r\n/g, "\n");
}

export function canonicalRunText(content) {
  return withoutByteOrderMark(normalizeLineEndings(String(content ?? "")));
}

// Stored bytes keep a byte order mark. Text that is parsed or evaluated does not.
export function withoutByteOrderMark(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}
