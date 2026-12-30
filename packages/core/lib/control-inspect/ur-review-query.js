// A passage selector replays the original search under its original binding.
// It is a freshness check, never an access grant or evidence of reviewer isolation.
export function parseReviewSelector(value) {
  if (typeof value !== 'string' || value.length > 288 || /[\r\n\0]/u.test(value)) return null;
  const match = /^(?:open:(\d{13}):(\d{1,3}):([a-f0-9]{64}) )?((rules|find|plans|runs) ([\p{L}\p{N}][\p{L}\p{N} _-]{0,159}))$/u.exec(value);
  if (!match || match[5] === 'rules' && match[1]) return null;
  const [, expires, index, proof, query, mode, topic] = match;
  const words = topic.normalize('NFKC').toLowerCase().trim().split(mode === 'rules' ? /[ _-]+/u : / +/u);
  const terms = [...new Set(words.filter(Boolean))];
  if (terms.length > 12 || terms.some(term => term.length > 128)) return null;
  return { expires: Number(expires), index: Number(index), proof, query, mode, terms };
}

// Conservative suffix folding for the English runtime contracts. Never stem a
// graph ID, Run selector, path or the original text sent to the coordinator.
function ruleStem(word) {
  if (!/^[a-z]{5,}$/u.test(word)) return word;
  // edits / editing, invalidation / invalidates, approval / approved
  const singular = word.replace(/([^sui])s$/u, '$1');
  return singular.replace(/^([a-z]{4,}?)(?:ing|ed)$/u, '$1')
    .replace(/(at|is)(?:ion|e)$/u, '$1').replace(/ov(?:al|e)$/u, 'ov');
}

// Use the very same vocabulary for contract discovery and passage ranking.
export function ruleMatcher(terms) {
  const roots = [...new Set(terms.map(ruleStem))];
  const index = new Map(roots.map((word, i) => [word, i]));
  function match(text, firstOnly = false) {
    let mask = 0, repeated = 0, distinct = 0, occurrences = 0;
    for (const [word] of text.normalize('NFKC').toLowerCase().matchAll(/[\p{L}\p{N}]+/gu)) {
      const i = index.get(ruleStem(word));
      if (i === undefined) continue;
      const bit = 1 << i;
      if (mask & bit) repeated |= bit;
      else distinct++;
      occurrences++;
      mask |= bit;
      if (firstOnly) break;
    }
    return { mask, repeated, distinct, occurrences };
  }
  return { size: roots.length, includes: text => match(text, true).mask !== 0, match };
}
