// The documented public check (REQ8): it reads a package and reports conformance facts for REQ4 to REQ7, and never a verdict.
// A fact is { rule, element, found, expected }. It reads files only: it never runs Git, GitHub or a Case, and imports nothing outside node:* and the fixture beside it.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GUID, LAYOUT, elements, target, walk } from './conformance.ts';

export interface Fact { rule: 'REQ4' | 'REQ5' | 'REQ6' | 'REQ7'; element: string; found: string; expected: string }

const fact = (rule: Fact['rule'], element: string, found: string, expected: string): Fact => ({ rule, element, found, expected });

/** The conformance facts of a package (default: the package named by KAAL_CHANGES_TARGET). */
export function check(pkg = target): Fact[] {
  const out: Fact[] = [];
  const els = elements(pkg);
  const seen = new Set<string>();
  for (const e of els) {
    const id = String(e.meta.id ?? ''); const guid = String(e.meta.guid ?? '');
    out.push(fact('REQ4', e.rel, id ? 'an id' : 'no id', 'an id'));
    out.push(fact('REQ4', e.rel, !guid ? 'no guid' : !GUID.test(guid) ? 'a guid that is not a random UUID' : seen.has(guid) ? 'a guid that repeats' : 'a random unique guid', 'a random unique guid'));
    if (guid) seen.add(guid);
    if (e.kind === 'plan' || e.kind === 'gap' || e.kind === 'block') {
      const form = e.kind === 'plan' ? /^CHG\d+$/ : e.kind === 'gap' ? /^GAP\d+$/ : /^BLK\d+$/;
      const name = e.kind === 'plan' ? 'CHG<n>' : e.kind === 'gap' ? 'GAP<n>' : 'BLK<n>';
      out.push(fact('REQ7', e.rel, form.test(id) ? name : `the id "${id}"`, name));
      const parts = e.rel.split('/');
      if (e.kind === 'plan' || /^CHG\d+$/.test(id)) out.push(fact('REQ7', e.rel, `the folder ${parts[1]}`, `the folder ${id}`));
      if (e.kind !== 'plan') out.push(fact('REQ7', e.rel, (parts[3] ?? '').startsWith(id + '-') || parts[3] === `${id}.md` ? 'a file name from the id' : `the file name ${parts[3]}`, 'a file name from the id'));
    }
  }
  for (const p of walk(pkg)) {
    const rel = p.slice(pkg.length + 1).split('\\').join('/');
    const top = rel.split('/')[0];
    if (rel.includes('/') && /^\d{2}-/.test(top) && !LAYOUT.includes(top) && /\.(md|test\.ts)$/.test(rel)) out.push(fact('REQ6', rel, `a folder outside the package layout (${top}) holds files`, 'files only in the package layout'));
  }
  out.push(fact('REQ6', '02-changes', els.some((e) => e.kind === 'plan') ? 'a Change' : 'no Change found, nothing was observed', 'a Change'));
  const where = ['skills/kaal-changes/references/change.md', '13-source/skills/kaal-changes/references/change.md'].find((r) => existsSync(join(pkg, r))) ?? 'skills/kaal-changes/references/change.md';
  const reference = join(pkg, where);
  const need = ['change-container', 'element-identity', 'case-placement'];
  const expected = 'the reference declaring ' + need.join(', ');
  if (!existsSync(reference)) out.push(fact('REQ5', where, 'missing', expected));
  else {
    const declared = (/^declares:\s*\[(.*)\]/m.exec(readFileSync(reference, 'utf8'))?.[1] ?? '').split(',').map((x) => x.trim()).filter(Boolean);
    out.push(fact('REQ5', where, need.every((n) => declared.includes(n)) ? expected : 'the reference declaring ' + (declared.join(', ') || 'nothing'), expected));
  }
  return out;
}
