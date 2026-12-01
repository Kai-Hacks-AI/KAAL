// Mechanics of Architecture records (architecture/F14 to F16). Pure: it reads no file. The caller supplies the text of
// the files it can observe, so the observation boundary is explicit (F15) and the package needs no dependency (N2).
// A record places a correction by addressing a Requirement (F, N) or a Defect (D) in the same field (F17): nothing else is added (N3).

const REF = /^([a-z][a-z0-9-]*)\/([FND])(\d+)$/;
const AID = /^([a-z][a-z0-9-]*)\/A(\d+)$/;

function frontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!m) return null;
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const v = kv[2].trim();
    const list = /^\[(.*)\]$/.exec(v);
    out[kv[1]] = list ? list[1].split(',').map((s) => s.trim()).filter(Boolean) : v;
  }
  return out;
}

// F14: reads an A-record by its form. Returns { id, title, addresses, problems }.
export function readRecord(path, text) {
  const problems = [];
  const fm = frontmatter(text);
  if (!fm) return { id: null, title: null, addresses: [], problems: ['no frontmatter'] };
  const id = typeof fm.id === 'string' ? fm.id : null;
  const title = typeof fm.title === 'string' ? fm.title : null;
  const addresses = Array.isArray(fm.addresses) ? fm.addresses : [];
  const m = id && AID.exec(id);
  if (!m) problems.push('id is not <capability>/A<n>');
  if (!title) problems.push('no title');
  if (addresses.length === 0) problems.push('addresses is empty or missing');
  const file = /(?:^|\/)A(\d+)\.md$/.exec(path);
  const folder = /(?:^|\/)03-architecture\/A(\d+)(?:-[^/]*)?\//.exec(path);
  if (!file) problems.push('file is not A<n>.md');
  if (!folder) problems.push('folder is not 03-architecture/A<n>-<slug>');
  if (m && file && file[1] !== m[2]) problems.push(`id number ${m[2]} differs from file A${file[1]}`);
  if (m && folder && folder[1] !== m[2]) problems.push(`id number ${m[2]} differs from folder A${folder[1]}`);
  return { id, title, addresses, problems };
}

// F15: a verdict for each reference inside the observation boundary. `observed` maps each observed capability
// namespace to the Requirement ids (F or N) and Defect ids (D) found in it. Returns the findings only: resolved references give none.
export function checkAddresses(records, observed) {
  const findings = [];
  for (const r of records) {
    if (!r.addresses || r.addresses.length === 0) { findings.push({ id: r.id, ref: null, verdict: 'INVALID' }); continue; }
    for (const ref of r.addresses) {
      const m = REF.exec(ref);
      if (!m) { findings.push({ id: r.id, ref, verdict: 'INVALID' }); continue; }
      const known = observed[m[1]];
      if (!known) findings.push({ id: r.id, ref, verdict: 'UNKNOWN' });
      else if (!known.includes(ref)) findings.push({ id: r.id, ref, verdict: 'INVALID' });
    }
  }
  return findings;
}

// F16: one more than the highest A-number observed in the namespace, 1 when none. It promises no permanence.
export function nextId(namespace, ids) {
  let max = 0;
  for (const id of ids) { const m = AID.exec(id); if (m && m[1] === namespace) max = Math.max(max, Number(m[2])); }
  return `${namespace}/A${max + 1}`;
}

// F18: the records that address an id, in the order handed in. Derived, never stored: a Defect carries no pointer. An id that no record
// addresses is unplaced, and no place is assumed for it. A Defect and its corrections are many to many, so the answer may hold several records.
export function addressing(id, records) {
  return records.filter((r) => Array.isArray(r.addresses) && r.addresses.includes(id)).map((r) => r.id);
}

// F23: reads the `## Interface` section of an A-record: lines `- <kind> <name>: <what an observer sees>`. The name is what a user calls or
// reads, never a source path or a language construct. Returns { entries: [{ kind, name, observable }], problems }.
const KINDS = ['operation', 'command', 'format'];
export function readInterface(text) {
  const entries = [];
  const problems = [];
  const lines = String(text).split(/\r?\n/);
  const start = lines.findIndex((l) => /^##\s+Interface\s*$/.test(l));
  if (start < 0) return { entries, problems: ['no ## Interface section'] };
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,2}\s/.test(line)) break;
    if (!/^\s*-\s/.test(line)) continue;
    const m = /^\s*-\s+(\S+)\s+([^:]*?)\s*:\s*(.*?)\s*$/.exec(line);
    if (!m) { problems.push(`not <kind> <name>: <observable result>: ${line.trim()}`); continue; }
    const [, kind, name, observable] = m;
    if (!KINDS.includes(kind)) { problems.push(`unknown kind ${kind}: ${line.trim()}`); continue; }
    if (!observable) { problems.push(`${name} has no observable result`); continue; }
    if (/[\\/]/.test(name) || /\.(?:[cm]?[jt]sx?|rs|cs|py|go|java)$/i.test(name) || /\s/.test(name)) {
      problems.push(`${name} is a source path or language construct, not a name a user calls or reads`);
      continue;
    }
    entries.push({ kind, name, observable });
  }
  if (entries.length === 0 && problems.length === 0) problems.push('the Interface section declares no entry');
  return { entries, problems };
}

// F22, N2: the KAAL capabilities, other than Foundation and Hosting, that a package.json depends on in any dependency field. Third-party
// libraries are allowed. Returns the sibling names, empty when there is none.
export function kaalSiblingDependencies(pkg) {
  const fields = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies', 'bundledDependencies', 'bundleDependencies'];
  const names = new Set();
  for (const f of fields) {
    const v = pkg && pkg[f];
    if (Array.isArray(v)) v.forEach((n) => names.add(n));
    else if (v && typeof v === 'object') Object.keys(v).forEach((n) => names.add(n));
  }
  return [...names].filter((n) => /(?:^|\/)kaal-/.test(n) && !/(?:^|\/)kaal-(?:hosting|foundation)$/.test(n));
}
