// The documented public check (REQ8): it reads a package and reports conformance facts for REQ4 to REQ7, REQ14 and REQ19, and never a verdict.
// A fact is { rule, element, found, expected }. It reads files only: it never runs Git, GitHub or a Case, and imports nothing outside node:* and the fixture beside it.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GUID, LAYOUT, elements, target, walk } from './conformance.ts';

export interface Fact { rule: 'REQ4' | 'REQ5' | 'REQ6' | 'REQ7' | 'REQ14' | 'REQ19'; element: string; found: string; expected: string }

const fact = (rule: Fact['rule'], element: string, found: string, expected: string): Fact => ({ rule, element, found, expected });

/** The conformance facts of a package (default: the package named by KAAL_CHANGES_TARGET). */
export function check(pkg = target): Fact[] {
  const out: Fact[] = [];
  const els = elements(pkg);
  const seen = new Set<string>();
  const recorded = new Set(els.filter((e) => e.kind === 'record').map((e) => e.rel.split('/')[1]));
  const folders = new Set(els.filter((e) => e.kind === 'plan' || e.kind === 'record').map((e) => e.rel.split('/')[1]));
  for (const f of [...folders].sort()) out.push(fact('REQ14', `02-changes/${f}`, recorded.has(f) ? 'a change.md' : 'no change.md', 'a change.md'));
  for (const e of els) {
    const id = String(e.meta.id ?? ''); const guid = String(e.meta.guid ?? '');
    out.push(fact('REQ4', e.rel, id ? 'an id' : 'no id', 'an id'));
    out.push(fact('REQ4', e.rel, !guid ? 'no guid' : !GUID.test(guid) ? 'a guid that is not a random UUID' : seen.has(guid) ? 'a guid that repeats' : 'a random unique guid', 'a random unique guid'));
    if (guid) seen.add(guid);
    // The Change id is held by the record; the plan of a Change that has one is PLANS' file with its own id (REQ14).
    const holder = e.kind === 'record' || (e.kind === 'plan' && !recorded.has(e.rel.split('/')[1]));
    if (holder || e.kind === 'gap' || e.kind === 'block') {
      const form = holder ? /^CHG\d+$/ : e.kind === 'gap' ? /^GAP\d+$/ : /^BLK\d+$/;
      const name = holder ? 'CHG<n>' : e.kind === 'gap' ? 'GAP<n>' : 'BLK<n>';
      out.push(fact('REQ7', e.rel, form.test(id) ? name : `the id "${id}"`, name));
      const parts = e.rel.split('/');
      if (holder || /^CHG\d+$/.test(id)) out.push(fact('REQ7', e.rel, `the folder ${parts[1]}`, `the folder ${id}`));
      if (!holder) out.push(fact('REQ7', e.rel, (parts[3] ?? '').startsWith(id + '-') || parts[3] === `${id}.md` ? 'a file name from the id' : `the file name ${parts[3]}`, 'a file name from the id'));
    }
  }
  // REQ19: a guid in `verifies` that is no element of this package is reported as written, never resolved. Only a plan Test Case beside a Block that also verifies a Block of its own Change may name a foreign Change.
  const own = new Set(els.map((e) => String(e.meta.guid ?? '')));
  for (const e of els.filter((x) => x.rel.endsWith('.test.ts'))) {
    const verifies = Array.isArray(e.meta.verifies) ? e.meta.verifies : [];
    const parts = e.rel.split('/');
    const beside = parts[0] === '02-changes' && parts[2] === 'blocks'
      && verifies.some((g) => els.some((b) => b.kind === 'block' && b.rel.split('/')[1] === parts[1] && String(b.meta.guid) === g));
    for (const g of verifies.filter((v) => !own.has(v))) {
      out.push(beside ? fact('REQ19', e.rel, `foreign Change guid ${g} beside a Block`, `foreign Change guid ${g} beside a Block`) : fact('REQ19', e.rel, `guid outside the package ${g}`, 'a guid of this package'));
    }
  }
  for (const p of walk(pkg)) {
    const rel = p.slice(pkg.length + 1).split('\\').join('/');
    const top = rel.split('/')[0];
    if (rel.includes('/') && /^\d{2}-/.test(top) && !LAYOUT.includes(top) && /\.(md|test\.ts)$/.test(rel)) out.push(fact('REQ6', rel, `a folder outside the package layout (${top}) holds files`, 'files only in the package layout'));
  }
  out.push(fact('REQ6', '02-changes', folders.size > 0 ? 'a Change' : 'no Change found, nothing was observed', 'a Change'));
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
