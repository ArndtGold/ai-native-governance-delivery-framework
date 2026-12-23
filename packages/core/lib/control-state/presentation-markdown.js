// Display-only Markdown handling for documents that are shown page by page.
// It reads no files, changes no document text and grants nothing.

const REPEATED_BYTES = 2048;
const NO_BLOCK = Object.freeze({ fence: null, table: null, header: null, paragraph: false });
const START = Object.freeze({ containers: [], ...NO_BLOCK });
const QUOTE = /^ {0,3}> ?/u;
const ITEM = /^( {0,3})([-+*]|\d{1,9}[.)])( +|$)/u;
const FENCE = /^ {0,3}(?:(`{3,})([^`]*)|(~{3,})(.*))$/u;
const FENCE_END = /^ {0,3}(`{3,}|~{3,}) *$/u;
const RULE = /^ {0,3}(?:(?:- *){3,}|(?:\* *){3,}|(?:_ *){3,})$/u;
const HEADING = /^ {0,3}#{1,6}(?: |$)/u;
const UNDERLINE = /^ {0,3}(?:=+|-+) *$/u;
const TABLE_RULE = /^ {0,3}\|? *:?-+:? *(?:\| *:?-+:? *)*\|? *$/u;

const lines = text => text.split(/\r\n?|\n/u);
const cells = row => row.trim().replace(/^\|/u, '').replace(/(?<!\\)\|$/u, '').split(/(?<!\\)\|/u).length;

function expandTabs(line) {
  if (!line.includes('\t')) return line;
  let text = '';
  for (const character of line) text += character === '\t' ? ' '.repeat(4 - text.length % 4) : character;
  return text;
}

// One step of the block structure that decides whether a line is code or part of
// a table: quotes and list items, fenced code (CommonMark) and tables (GFM).
function advance(state, raw) {
  let rest = expandTabs(raw);
  const containers = [];
  for (const container of state.containers) {
    if (container.quote) {
      const quote = QUOTE.exec(rest);
      if (!quote) break;
      rest = rest.slice(quote[0].length);
    } else {
      if (rest.trim() ? !rest.startsWith(' '.repeat(container.width)) : container.empty) break;
      rest = rest.slice(container.width);
    }
    containers.push(container.empty ? { ...container, empty: false } : container);
  }
  const matched = containers.length === state.containers.length;
  if (state.fence && matched) {
    const end = FENCE_END.exec(rest)?.[1];
    return end?.startsWith(state.fence.marker) ? { containers, ...NO_BLOCK, closed: true } : state;
  }
  let paragraph = matched && state.paragraph, nested = false;
  while (rest.trim()) {
    const quote = QUOTE.exec(rest);
    const item = quote || RULE.test(rest) || paragraph && UNDERLINE.test(rest) ? null : ITEM.exec(rest);
    if (quote) {
      containers.push({ quote: true });
      rest = rest.slice(quote[0].length);
    } else if (item) {
      const [all, indent, marker, spaces] = item, empty = !rest.slice(all.length);
      // Only a first numbered item with content may interrupt a paragraph.
      if (paragraph && (empty || marker.length > 1 && Number(marker.slice(0, -1)) !== 1)) break;
      const width = indent.length + marker.length + (empty || spaces.length > 4 ? 1 : spaces.length);
      containers.push({ width, empty, prefix: rest.slice(0, width).padEnd(width) });
      rest = rest.slice(width);
    } else break;
    nested = true;
    paragraph = false;
  }
  if (!rest.trim()) return { containers, ...NO_BLOCK };
  const fence = FENCE.exec(rest);
  if (fence) return { containers, ...NO_BLOCK, fence: { indent: rest.search(/[^ ]/u), marker: fence[1] ?? fence[3], info: (fence[2] ?? fence[4]).trim() } };
  const other = RULE.test(rest) || HEADING.test(rest);
  // A paragraph continues without the marks of its quote or list item.
  if (!matched && !nested && state.paragraph && !other) return { ...state, header: rest };
  const code = /^ {4}/u.test(rest);
  if (matched && !nested && !other && !code) {
    if (state.table) return state;
    if (state.header && rest.includes('|') && TABLE_RULE.test(rest) && cells(state.header) === cells(rest))
      return { containers, ...NO_BLOCK, table: { header: state.header, rule: rest } };
  }
  if (other || paragraph && UNDERLINE.test(rest) || code && !paragraph) return { containers, ...NO_BLOCK };
  return { containers, ...NO_BLOCK, header: rest, paragraph: true };
}

const scan = rows => rows.reduce(advance, START);

// A continued table keeps its existing indentation and quote prefixes.
function tablePrefix(containers) {
  let prefix = '', column = 0;
  for (const container of containers) {
    if (!container.quote) { column += container.width; continue; }
    if (column > 3) return null;
    prefix += ' '.repeat(column) + '> ';
    column = 0;
  }
  return column > 3 ? null : prefix + ' '.repeat(column);
}

function repeatedOpening(state, next) {
  const after = advance(state, next);
  let rows, prefix;
  if (state.fence) {
    // The block may have ended with its list item or quote exactly at the page break.
    if (after.fence !== state.fence && !after.closed) return '';
    const { indent, marker, info } = state.fence;
    // Fence indents are relative to the list item and can differ at either
    // end. Restore the list on the opening line so the original close matches.
    prefix = state.containers.map(item => item.quote ? '> ' : item.prefix).join('');
    // Extra spaces after a list marker would increase the required indent
    // of every subsequent line, including the closing fence.
    if (!state.containers.at(-1)?.width) prefix += ' '.repeat(indent);
    rows = [marker + (Buffer.byteLength(info) > REPEATED_BYTES ? '' : info)];
  } else {
    const { table } = after;
    if (!table) return '';
    prefix = tablePrefix(state.containers);
    rows = state.table ? [table.header, table.rule] : [table.header];
    if (Buffer.byteLength(rows.join('')) > REPEATED_BYTES) return '';
  }
  return prefix === null ? '' : rows.map(row => prefix + row + '\n').join('');
}

export function closeOpenFence(text) {
  const rows = lines(text);
  if (!rows.at(-1)) rows.pop();
  const { containers, fence } = scan(rows);
  if (!fence) return text;
  return text + (/[\r\n]$/u.test(text) ? '' : '\n')
    + containers.map(container => container.quote ? '> ' : ' '.repeat(container.width)).join('') + fence.marker;
}

// The page holds exactly bytes start to end. Lines added before and after it make
// the page readable on its own and never belong to the document.
export function renderDocumentPage(bytes, start, end) {
  const page = bytes.subarray(start, end).toString('utf8');
  const before = lines(bytes.subarray(0, start).toString('utf8'));
  const cut = before.pop();
  return closeOpenFence(repeatedOpening(scan(before), cut + lines(page)[0]) + page);
}

// A Markdown link target reads a backslash before punctuation as an escape.
export function markdownFilePath(path, windows = process.platform === 'win32') {
  if (/[<>\r\n]/u.test(path)) throw Error('preview_path_unsafe');
  return path.replaceAll('\\', windows ? '/' : '\\\\').replace(/&(?=#?[A-Za-z0-9]+;)/gu, '\\&');
}
