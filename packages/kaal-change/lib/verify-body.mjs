// change/verify Body (change/CTL11, change/F94, change/F95): a pure judge of the body of a pull request against the declaration of its type.
// Removes every comment, again until none is left (one that is never closed, to the end of the text): a removal can join the pieces of a new one (`<!<!---->--`).
const stripComments = (text) => {
  let t = text;
  for (;;) {
    const open = t.indexOf('<!--');
    const close = open < 0 ? -1 : t.indexOf('-->', open + 4);
    if (open >= 0 && close < 0) return t.slice(0, open); // a comment never closed hides the rest, as a renderer shows it
    if (close < 0) return t;
    t = t.slice(0, open) + t.slice(close + 3);
  }
};
const bare = (lines) => stripComments(lines.join('\n')).trim();
const sections = (body) => {
  const out = [];
  const preamble = [];
  let fenced = false;
  let commented = false;
  for (const line of body.replace(/\r\n?/g, '\n').split('\n')) {
    const m = !fenced && !commented ? /^## (.+)$/.exec(line) : null;
    if (m) out.push({ name: m[1], lines: [] });
    else if (out.length > 0) out[out.length - 1].lines.push(line);
    else preamble.push(line);
    if (!commented && /^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (!fenced) commented = commented ? !line.includes('-->') : /<!--(?![\s\S]*-->)/.test(line);
  }
  return { preamble: bare(preamble), parts: out.map((s) => ({ name: s.name, text: bare(s.lines) })) };
};
const key = (f) => `${f.kind}:${f.chapter ?? ''}`;
const unknown = (cause) => ({ verdict: 'UNKNOWN', applies: true, findings: [], message: `verify Body: unknown, ${cause}` });
const valid = (d) => d !== null && typeof d === 'object' && Array.isArray(d.chapters) && d.chapters.length > 0 && d.chapters.every((c) => c !== null && typeof c === 'object' && typeof c.name === 'string' && c.name !== '') && (d.visible === undefined || typeof d.visible === 'string');

export function verifyBody({ type, body, declarations }) {
  if (typeof type !== 'string' || type === '') return unknown('the type is not given');
  if (type === 'none') return { verdict: 'PASS', applies: false, findings: [], message: 'verify Body: no KAAL type governs this pull request, nothing to judge' };
  if (!Array.isArray(declarations)) return unknown('the declarations are not given');
  if (typeof body !== 'string') return unknown('the body is not text');
  const named = declarations.filter((d) => d !== null && typeof d === 'object' && d.type === type);
  if (named.length === 0) return unknown(`no declaration names the type ${type}`);
  if (named.length > 1) return unknown(`${named.length} declarations name the type ${type}`);
  const declaration = named[0];
  if (!valid(declaration)) return unknown(`the declaration of ${type} is not valid`);
  const names = declaration.chapters.map((c) => c.name);
  const twice = names.find((n, i) => names.indexOf(n) !== i);
  if (twice !== undefined) return unknown(`the declaration of ${type} is not valid: the chapter ${twice} is named twice`);
  const declared = declaration.chapters.map((c) => c.name);
  const { preamble, parts } = sections(body);
  const found = parts.map((p) => p.name);
  const findings = [];
  if (declaration.visible !== undefined) { if (preamble !== declaration.visible.trim()) findings.push({ kind: 'missing-visible' }); } else if (preamble !== '') findings.push({ kind: 'stray-text' });
  for (const name of declared) {
    const count = found.filter((n) => n === name).length;
    if (count === 0) findings.push({ kind: 'missing-chapter', chapter: name });
    if (count > 1) findings.push({ kind: 'repeated-chapter', chapter: name });
  }
  for (const name of declared) if (parts.find((p) => p.name === name)?.text === '') findings.push({ kind: 'empty-chapter', chapter: name });
  for (const name of new Set(found)) if (!declared.includes(name)) findings.push({ kind: 'extra-chapter', chapter: name });
  const seen = [...new Set(found.filter((n) => declared.includes(n)))];
  const expected = declared.filter((n) => seen.includes(n));
  const at = seen.findIndex((n, i) => n !== expected[i]);
  if (at >= 0) findings.push({ kind: 'out-of-order', chapter: seen[at] });
  findings.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
  const ok = findings.length === 0;
  const message = ok ? `verify Body: the ${type} body holds its declared chapters` : `verify Body: the ${type} body does not hold its declared chapters: ${findings.map((f) => `${f.kind}${f.chapter === undefined ? '' : ' ' + f.chapter}`).join(', ')}`;
  return { verdict: ok ? 'PASS' : 'FAIL', applies: true, findings: findings.map((f) => ({ ...f, message: `${type}: ${f.kind}${f.chapter === undefined ? '' : ' ' + f.chapter}` })), message };
}
