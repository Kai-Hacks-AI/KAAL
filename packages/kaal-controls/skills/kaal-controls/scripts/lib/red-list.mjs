// The check of a red list (controls/F260): is this document a well formed `kaal-controls/red-list@1` list?
// Pure: it opens no file and imports nothing. The caller reads the file and hands over the parsed document or its JSON text.
export const RED_LIST_SCHEMA = 'kaal-controls/red-list@1';

const text = (x) => typeof x === 'string' && x.trim() !== '';
const unknown = (finding) => ({ verdict: 'UNKNOWN', ids: [], entries: [], findings: [finding] });

/** Answers { verdict, ids, entries, findings }. PASS with the ids and the validated entries ({ id, reference }, as given) in order (an empty list passes with none); anything else is UNKNOWN with the cause and no entries, never an empty list. */
export function readRedList(input) {
  let document = input;
  if (typeof input === 'string') {
    try { document = JSON.parse(input); } catch { return unknown('the text is not JSON'); }
  }
  if (document === null || typeof document !== 'object' || Array.isArray(document)) return unknown('the list is not an object');
  if (document.schema !== RED_LIST_SCHEMA) return unknown(`the schema is ${typeof document.schema === 'string' ? document.schema : 'missing'}, not ${RED_LIST_SCHEMA}`);
  if (!Array.isArray(document.entries)) return unknown('entries is missing or not a list');
  const ids = [];
  const entries = [];
  const seen = new Set();
  for (const [i, entry] of document.entries.entries()) {
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) return unknown(`entry ${i} is not an object`);
    if (!text(entry.id)) return unknown(`entry ${i} has no id`);
    if (!text(entry.reference)) return unknown(`entry ${i} has no reference`);
    if (seen.has(entry.id)) return unknown(`the id ${entry.id} is repeated`);
    seen.add(entry.id);
    ids.push(entry.id);
    entries.push({ id: entry.id, reference: entry.reference });
  }
  return { verdict: 'PASS', ids, entries, findings: [] };
}
