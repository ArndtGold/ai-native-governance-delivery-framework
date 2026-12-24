import { expect, it } from 'vitest';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-expect-error Core modules carry no type declarations.
import * as core from '../../core/lib/control-state/presentation-markdown.js';

const { closeOpenFence, markdownFilePath, renderDocumentPage } = core as {
  closeOpenFence(text: string): string;
  markdownFilePath(path: string, windows?: boolean): string;
  renderDocumentPage(bytes: Uint8Array, start: number, end: number): string;
};
const { Buffer } = globalThis as unknown as { Buffer: { from(text: string): Uint8Array } };
const part = (bytes: Uint8Array, start: number, end?: number) => new TextDecoder().decode(bytes.subarray(start, end));
const render = (text: string) => renderToStaticMarkup(<Markdown remarkPlugins={[remarkGfm]} urlTransform={url => url}>{text}</Markdown>);

// The delivery appends the decision question behind a page. It must be ordinary
// text, neither code nor part of a list or quote that the page left open.
const QUESTION = 'Diese Fassung freigeben oder weiter bearbeiten?';
const readable = (page: string) => render(page + '\n\n' + QUESTION).endsWith(`<p>${QUESTION}</p>`);

function breaks(text: string) {
  const bytes = Buffer.from(text), result = [0];
  bytes.forEach((byte, index) => { if (byte === 10 && index + 1 < bytes.length) result.push(index + 1); });
  return { bytes, starts: result };
}

const documents: Record<string, string> = {
  'changes as diff': 'Previous · lines 1\n\n```diff\n-# Old\n-```js\n-code\n-```\n```\n\nProposed · lines 1\n\n```diff\n+# New\n+| a | b |\n```\n\n## Effects of approval\n\nNone\n',
  'fence inside fence': '````md\n```js\nconst a = 1;\n```\n- item\n````\n\ntext\n',
  'tildes with language': 'intro\n~~~~ text\n``` no end\n~~~ no end\n~~~~\nend\n',
  'code in a list': '- item\n\n  ```js\n  const a = 1;\n\n  const b = 2;\n  ```\n\n  more\n- next\n',
  'code in a numbered list': '1. one\n   ```\n   code\n   ```\n2. two\n',
  'code in a quote': '> quote\n>\n> ```sh\n> npm test\n> ```\n>\n> end\n\ntext\n',
  'code in a list in a quote': '> - item\n>   ```\n>   code\n>   ```\n\ntext\n',
  'list left with open code': '- item\n  ```\n  code\n\nnext paragraph\n',
  table: '## Values\n\n| Name | Value |\n|:---|---:|\n| `a` | 1 |\n| b \\| c | 2 |\n\ntext\n',
  'table in a quote': '> | a | b |\n> |---|---|\n> | 1 | 2 |\n\ntext\n',
  'never closed': '# Title\n\n```\nopen\n- item\n| a | b |\n|---|---|\n',
  'windows line ends': '# Title\r\n\r\n```js\r\nconst a = 1;\r\n```\r\n\r\n| a | b |\r\n|---|---|\r\n| 1 | 2 |\r\n',
  'without final line end': 'text\n\n```\ncode',
};

it.each(Object.entries(documents))('shows the question behind every page as text: %s', (_name, text) => {
  const { bytes, starts } = breaks(text);
  for (const start of starts) for (const end of [...starts.filter(value => value > start), bytes.length]) {
    const page = renderDocumentPage(bytes, start, end);
    expect(readable(page), JSON.stringify(page)).toBe(true);
    expect(page).toContain(part(bytes, start, end));
  }
  expect(readable(closeOpenFence(text))).toBe(true);
});

it('keeps the approval summary outside continued list code with different fence indents', () => {
  for (const [opening, closing] of [[4, 3], [3, 4], [4, 4]]) {
    const text = ['1. Example with code', '', ' '.repeat(opening) + '```js',
      '   const a = 1;', '   const b = 2;', ' '.repeat(closing) + '```', '',
      '## Follow-up checks', 'Check this.', '', '## AGDF Approval Summary', 'Decision'].join('\n');
    const { bytes, starts } = breaks(text);
    for (const start of [starts[4], starts[5]]) {
      const page = renderDocumentPage(bytes, start, bytes.length);
      expect(page).toContain(part(bytes, start));
      const html = render(page);
      expect(html).toContain('<h2>Follow-up checks</h2>');
      expect(html).toContain('<h2>AGDF Approval Summary</h2>');
      if (start === starts[4]) expect(html).toContain('<code class="language-js">const b = 2;\n</code>');
    }
  }
});

it('shows code and tables of a later page like on the first', () => {
  const later = (name: string, first: string) => {
    const { bytes, starts } = breaks(documents[name]), start = starts.find(value => part(bytes, value).startsWith(first))!;
    return render(renderDocumentPage(bytes, start, bytes.length));
  };
  // Without the completion, the closing line of the block would open a new one.
  const cut = documents['changes as diff'].slice(documents['changes as diff'].indexOf('-code'));
  expect(readable(cut.slice(0, cut.indexOf('\n\nProposed')))).toBe(false);
  expect(later('changes as diff', '-code')).toMatch(/^<pre><code class="language-diff">-code\n-```\n<\/code><\/pre>/u);
  expect(later('fence inside fence', 'const a')).toMatch(/^<pre><code class="language-md">const a = 1;\n```\n- item\n<\/code><\/pre>/u);
  expect(later('code in a quote', '> npm test')).toMatch(/^<blockquote>\s*<pre><code class="language-sh">npm test\n<\/code><\/pre>/u);
  expect(later('table', '| b ')).toMatch(/^<table><thead><tr><th style="text-align:left">Name<\/th>/u);
  expect(later('table', '|:---')).toContain('<td style="text-align:right">1</td>');
  expect(later('table in a quote', '> | 1')).toMatch(/^<blockquote>\s*<table>/u);
});

// Fixed seed, so a failure can be repeated. Indented code outside a list is left
// out: directly before a list, CommonMark parsers disagree about it.
it('agrees with the Markdown parser for generated documents', () => {
  let state = 20261222;
  const random = (limit: number) => { state = (state * 1103515245 + 12345) & 0x7fffffff; return Math.floor(state / 0x80000000 * limit); };
  const parts = ['alpha', 'beta', '`inline`', '| a | b |', '|---|---|', '| x | y | z |', 'a | b', '--- | ---', '- item', '+ plus', '-', '1. one', '2. two',
    '10) ten', '   - nested', '- [ ] task', '> quote', '> - item', '> ```', '> | a | b |', '> |---|---|', '```', '```js', '```a`b', '````', '~~~', '~~~~ diff',
    '- ```', '# head', '***', '===', '', ''];
  for (let round = 0; round < 500; round++) {
    const text = Array.from({ length: 4 + random(24) }, () => ' '.repeat(random(4) ? 0 : random(4)) + parts[random(parts.length)]).join(round % 9 ? '\n' : '\r\n');
    const { bytes, starts } = breaks(text), start = starts[random(starts.length)], ends = [...starts.filter(value => value > start), bytes.length];
    const page = renderDocumentPage(bytes, start, ends[random(ends.length)]);
    expect(readable(page), JSON.stringify({ round, text, page })).toBe(true);
    expect(readable(closeOpenFence(text)), JSON.stringify({ round, text })).toBe(true);
  }
}, 30_000);

it('links the exact file on every platform', () => {
  const target = (path: string, windows: boolean) => {
    const href = render(`[Geprüfte Vorschau öffnen](<${markdownFilePath(path, windows)}>)`).match(/^<p><a href="([^"]*)">/u)?.[1];
    return href && decodeURI(href.replaceAll('&amp;', '&'));
  };
  const file = '.agdf\\control\\runs\\run-1\\control\\presentations\\1.preview.html';
  expect(target('C:\\Workspace\\repo\\' + file, true)).toBe('C:/Workspace/repo/' + file.replaceAll('\\', '/'));
  expect(target('C:\\Users\\Jörg & Co\\_repo_ (1)\\&amp;\\' + file, true)).toBe('C:/Users/Jörg & Co/_repo_ (1)/&amp;/' + file.replaceAll('\\', '/'));
  expect(target('\\\\server\\share\\' + file, true)).toBe('//server/share/' + file.replaceAll('\\', '/'));
  expect(target('/home/user/my repo/.agdf/control/1.preview.html', false)).toBe('/home/user/my repo/.agdf/control/1.preview.html');
  expect(target('/home/user/a\\.b/1.preview.html', false)?.replace('%5C', '\\')).toBe('/home/user/a\\.b/1.preview.html');
  // The review card links the presented document the same way.
  const document = '.agdf\\control\\runs\\run-1\\documents\\PRD.md', portable = document.replaceAll('\\', '/');
  expect(target('C:\\Workspace\\repo\\' + document, true)).toBe('C:/Workspace/repo/' + portable);
  expect(target('\\\\server\\share\\' + document, true)).toBe('//server/share/' + portable);
  expect(target('/Users/anna/my repo/' + portable, false)).toBe('/Users/anna/my repo/' + portable);
  expect(target('/home/user/repo/' + portable, false)).toBe('/home/user/repo/' + portable);
  for (const path of ['C:\\a<b', 'C:\\a>b', 'C:\\a\nb']) expect(() => markdownFilePath(path)).toThrow('preview_path_unsafe');
});
