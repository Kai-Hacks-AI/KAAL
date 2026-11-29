// change/verify Body (change/CTL11, change/F94): a pure judge of the body of a pull request against the declaration of its type.
const headings = (body) => body.split('\n').flatMap((line) => { const m = /^## (.+)$/.exec(line); return m ? [m[1]] : []; });

export function verifyBody({ type, body, declarations }) {
  const declared = declarations.find((d) => d.type === type).chapters.map((c) => c.name);
  const found = headings(body);
  const ok = found.length === declared.length && found.every((n, i) => n === declared[i]);
  return { verdict: ok ? 'PASS' : 'FAIL', applies: true, findings: [], message: `verify Body: the ${type} body ${ok ? 'holds' : 'does not hold'} its declared chapters` };
}
