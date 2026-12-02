// Case controls/T1837 tests: controls/F245
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T1837';
export const tests = ['controls/F245'];
export const title = 'a record declares the drift strategy for a preventive, a detective or a corrective control with its declaration and pin source, a corrective one also names the identity it acts as, and a malformed declaration is refused with its recovery';
// An enduring Case over made-up records: the strategy covers many controls, the way the ratchet does, and is not tied to what it is applied to.
export async function run() {
  const { findControls } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/lib/find-controls.mjs')).href);
  const rec = (n, type, extra) => ({ path: `x/CTL${n}.md`, text: `---\nid: x/CTL${n}\ntitle: t\ndescription: d\ntype: ${type}\nstatus: designed\nhas: [x/I1]\n${extra}---\n# x/CTL${n}\n` });
  const drift = 'strategy: drift\ndeclaration: decl/a.json\npin-source: pins.json\n';
  const find = (n, type, extra) => findControls([rec(n, type, extra)]).controls[0];
  for (const type of ['preventive', 'detective']) assert.equal(find(1, type, drift).valid, true, `${type} drift is valid`);
  assert.equal(find(2, 'corrective', drift + 'identity: the-fixer\n').valid, true, 'a corrective drift control names its identity');
  // A corrective one needs an identity and only a corrective one may name it; a directive one is no drift control; both sources are required.
  const bad = (n, type, extra, field) => { const c = find(n, type, extra); assert.equal(c.valid, false, `${type} ${field}`); assert.ok(c.problems.some((p) => p.field === field && p.recovery), `${field} is named with a recovery`); };
  bad(3, 'corrective', drift, 'identity');
  bad(4, 'preventive', drift + 'identity: the-fixer\n', 'identity');
  bad(5, 'directive', drift, 'strategy');
  bad(6, 'preventive', 'strategy: drift\npin-source: pins.json\n', 'declaration');
  bad(7, 'preventive', 'strategy: drift\ndeclaration: decl/a.json\n', 'pin-source');
  bad(8, 'preventive', drift + 'baseline-source: b.json\n', 'baseline-source');
  bad(9, 'preventive', 'declaration: decl/a.json\n', 'declaration');
  bad(10, 'preventive', 'strategy: other\n', 'strategy');
  // The ratchet is as it was.
  assert.equal(find(11, 'detective', 'strategy: ratchet\n').valid, false, 'a ratchet is still only preventive');
}
