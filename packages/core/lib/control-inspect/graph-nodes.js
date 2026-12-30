// Source offsets preserve original text, including line endings. Fenced examples
// never register headings; only exact level-three IDs own a node.
export function graphNodesById(content) {
  const nodeId = /^CG-[A-Za-z0-9_-]+$/;
  const headings = []; let offset = 0, fence = null;
  for (const line of content.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)/);
    if (marker) {
      if (!fence) fence = { char: marker[1][0], length: marker[1].length };
      else if (marker[1][0] === fence.char && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
    } else if (!fence) {
      const heading = line.match(/^ {0,3}(#{1,3})\s+(.+?)\s*(?:\r?\n)?$/);
      if (heading) headings.push({ level: heading[1].length, id: heading[2], offset });
    }
    offset += line.length;
  }
  const result = new Map();
  for (let i = 0; i < headings.length; i++) {
    const heading = headings[i];
    if (heading.level !== 3 || !nodeId.test(heading.id)) continue;
    const text = content.slice(heading.offset, headings[i + 1]?.offset ?? content.length);
    const entries = result.get(heading.id) ?? []; entries.push(text); result.set(heading.id, entries);
  }
  return result;
}
