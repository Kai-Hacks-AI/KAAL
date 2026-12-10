/*---
id: TC26
guid: 4d8e5950-9e6d-4976-ab49-bfffd90b288e
verifies: [6187fb48-afd7-4f87-8313-f7fa53eddce6]
---*/
// Target Test Case of REQ19: cross planning is negotiation. A Block may name a Gap of another capability as written; every Test Case stays inside its package.
// RED at this PLAN: the check reports no REQ19 facts yet. It verifies through the public check and reads no internals.
// Fixtures are built at run time. It runs no other Test Case.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { check } from '../13-source/skills/kaal-changes/libs/check.ts';

const meta = (id: string, guid: string, extra = '') => `---\nid: ${id}\nguid: ${guid}\n${extra}---\n`;
const tc = (id: string, verifies: string[]) => `/*---\nid: ${id}\nguid: ${randomUUID()}\nverifies: [${verifies.join(', ')}]\n---*/\n`;
function put(root: string, f: string, text: string) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }
function base(blockExtra = '') {
  const root = mkdtempSync(join(tmpdir(), 'tc26-'));
  const [c, g, b, req] = Array.from({ length: 4 }, () => randomUUID());
  put(root, '11-requirements/REQ1.md', meta('REQ1', req));
  put(root, '02-changes/CHG1/change.md', meta('CHG1', c));
  put(root, '02-changes/CHG1/plan.md', meta('PLN1', randomUUID()));
  put(root, '02-changes/CHG1/gaps/GAP1-a.md', meta('GAP1', g, `targets: [${req}]\n`));
  put(root, '02-changes/CHG1/blocks/BLK1-b.md', meta('BLK1', b, blockExtra));
  return { root, g, b, req };
}
const facts = (root: string) => check(root).filter((f) => f.rule === ('REQ19' as never));

test('TC26: a Block may name a Gap of another capability, and the check reports it as written, as a fact that agrees', () => {
  const supplierGap = randomUUID().toUpperCase(); // written in capitals: the check must not normalise it
  const f = base(`gap: ${supplierGap}\n`);
  const got = facts(f.root);
  assert.equal(got.length, 1, 'the foreign Gap is reported');
  assert.equal(got[0]!.found, got[0]!.expected);
  assert.equal(got[0]!.found, `foreign Gap guid ${supplierGap} referenced by a Block`, 'the fact carries the guid as written');
  assert.equal(got[0]!.element, '02-changes/CHG1/blocks/BLK1-b.md');
});

test('TC26: no Test Case may name a guid outside its package: a solution, a gap and a plan Test Case beside a Block all stay inside', () => {
  const f = base();
  const [a, b, c] = [randomUUID(), randomUUID(), randomUUID()];
  put(f.root, '11-requirements/TCt.test.ts', tc('TCt', [f.req, a]));
  put(f.root, '02-changes/CHG1/gaps/TCg.test.ts', tc('TCg', [f.g, b]));
  put(f.root, '02-changes/CHG1/blocks/TCb.test.ts', tc('TCb', [f.b, c]));
  const got = facts(f.root);
  assert.equal(got.length, 3);
  assert.deepEqual(got.map((x) => x.found).sort(), [a, b, c].map((x) => `guid outside the package ${x}`).sort(), 'each fact carries its guid as written, a plan Test Case included');
  for (const x of got) assert.equal(x.expected, 'a guid of this package');
});

test('TC26: a Block that names a Gap of its own package, and Test Cases that name only their own elements, yield no such fact', () => {
  const own = randomUUID();
  const f = base(`gap: ${own}\n`);
  put(f.root, '02-changes/CHG1/gaps/GAP2-own.md', meta('GAP2', own));
  put(f.root, '02-changes/CHG1/blocks/TCb.test.ts', tc('TCb', [f.b]));
  assert.deepEqual(facts(f.root), []);
});
