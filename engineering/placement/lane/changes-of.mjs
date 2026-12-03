// Which Changes of a package are open, which Cases belong to each and which REDs each plans (engineering/F233). Pure: it reads the entries it is given.
// A Case belongs to a Change by the chain Case `tests` -> Requirement `serves` -> Intent <- Change `implements`; a Change is open until its folder holds act.md.
const list = (text, key) => {
  const m = text.match(new RegExp(`^${key}:\\s*\\[([^\\]]*)\\]`, 'm'));
  return m ? m[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
};
const idOf = (text) => text.match(/^id:\s*(\S+)/m)?.[1];

// A Change plans its REDs in its own folder: planned-red.json, kaal-change/planned-red@1 (Change's contract, C272): entries { id, reference }, id the test id of the Case where it lives, reference the Change that holds the allowance.
const plannedOf = (text, folder, change) => {
  if (text === undefined) return [];
  let json;
  try { json = JSON.parse(text); } catch { throw new Error(`${folder}/planned-red.json is not JSON`); }
  const ok = json?.schema === 'kaal-change/planned-red@1' && Array.isArray(json.entries) && json.entries.every((e) => typeof e?.id === 'string' && e.reference === change) && new Set(json.entries.map((e) => e.id)).size === json.entries.length;
  if (!ok) throw new Error(`${folder}/planned-red.json is not kaal-change/planned-red@1 with an id and the reference ${change} for each entry, each id once`);
  return json.entries.map((e) => e.id);
};

export function changesOf(files) {
  const byPath = new Map(files.map((f) => [f.path, f.text]));
  const requirementsServing = new Map(); // requirement id -> intents
  for (const [path, text] of byPath) if (/^02-requirements\/[^/]+\/F[^/]*\.md$/.test(path) && idOf(text)) requirementsServing.set(idOf(text), list(text, 'serves'));
  const cases = new Map(); // intent id -> Case paths
  for (const [path, text] of byPath) {
    if (!/^02-requirements\/.+\/T\d+\.test\.mjs$/.test(path)) continue;
    const tested = (text.match(/export const tests = \[([^\]]*)\]/)?.[1] ?? '').split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
    for (const requirement of tested) for (const intent of requirementsServing.get(requirement) ?? []) cases.set(intent, [...(cases.get(intent) ?? []), path]);
  }
  const changes = [];
  for (const [path, text] of byPath) {
    const m = path.match(/^(0[012]-changes)\/([^/]+)\/C\d+\.md$/);
    if (!m || !idOf(text)) continue;
    changes.push({ id: idOf(text), open: !byPath.has(`${m[1]}/${m[2]}/act.md`), planned: plannedOf(byPath.get(`${m[1]}/${m[2]}/planned-red.json`), m[2], idOf(text)), cases: list(text, 'implements').flatMap((i) => cases.get(i) ?? []).sort() });
  }
  return changes.sort((a, b) => (a.id < b.id ? -1 : 1));
}
