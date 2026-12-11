/*---
id: TC26
guid: 4d8e5950-9e6d-4976-ab49-bfffd90b288e
verifies: [6187fb48-afd7-4f87-8313-f7fa53eddce6]
---*/
// Target Test Case of REQ19: cross planning is negotiation. every Test Case stays inside its package, and the check reports a guid outside it as written.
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
  const [c, g, b, req, plan] = Array.from({ length: 5 }, () => randomUUID());
  put(root, '11-requirements/REQ1.md', meta('REQ1', req));
  put(root, '02-changes/CHG1/change.md', meta('CHG1', c));
  put(root, '02-changes/CHG1/plan.md', meta('PLN1', randomUUID()));
  put(root, '02-changes/CHG1/gaps/GAP1-a.md', meta('GAP1', g, `targets: [${req}]\n`));
  put(root, '02-changes/CHG1/blocks/BLK1-b.md', meta('BLK1', b, blockExtra));
  return { root, g, b, req, change: c, plan };
}
const facts = (root: string) => check(root).filter((f) => f.rule === ('REQ19' as never));

test('TC26: no Test Case may name a guid outside its package: a solution, a gap and a Test Case of any other place all stay inside', () => {
  const f = base();
  const [a, b, c] = [randomUUID(), randomUUID(), randomUUID()];
  put(f.root, '11-requirements/TCt.test.ts', tc('TCt', [f.req, a]));
  put(f.root, '02-changes/CHG1/gaps/TCg.test.ts', tc('TCg', [f.g, b]));
  put(f.root, '02-changes/CHG1/blocks/TCb.test.ts', tc('TCb', [f.b, c]));
  const got = facts(f.root);
  assert.equal(got.length, 3);
  assert.deepEqual(got.map((x) => x.found).sort(), [a, b, c].map((x) => `guid outside the package ${x}`).sort(), 'each fact carries its guid as written, whatever the place of the Test Case');
  for (const x of got) assert.equal(x.expected, 'a guid of this package');
});

test('TC26: Test Cases that name only their own elements yield no such fact, and a capitalised foreign guid is carried as written', () => {
  const f = base();
  put(f.root, '02-changes/CHG1/gaps/TCg.test.ts', tc('TCg', [f.g]));
  assert.deepEqual(facts(f.root), []);
  const foreign = randomUUID().toUpperCase();
  put(f.root, '11-requirements/TCt.test.ts', tc('TCt', [f.req, foreign]));
  assert.deepEqual(facts(f.root).map((x) => x.found), [`guid outside the package ${foreign}`]);
});

test('TC26: a Test Case that names a Change of its own package is reported too: a Change is never a verification target', () => {
  const f = base();
  const chgGuid = f.change;
  put(f.root, '02-changes/CHG1/gaps/TCg.test.ts', tc('TCg', [f.g, chgGuid]));
  const got = facts(f.root);
  assert.equal(got.length, 1);
  assert.deepEqual([got[0]!.element, got[0]!.found, got[0]!.expected], ['02-changes/CHG1/gaps/TCg.test.ts', `Change ${chgGuid} as a verification target`, 'a Gap of this package']);
});

test('TC26: a legacy Change has no record, so its plan.md carries the Change identity and is no verification target either', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc26-'));
  const [c, g] = [randomUUID(), randomUUID()];
  put(root, '02-changes/CHG1/plan.md', meta('CHG1', c));
  put(root, '02-changes/CHG1/gaps/GAP1-a.md', meta('GAP1', g));
  put(root, '02-changes/CHG1/gaps/TCg.test.ts', tc('TCg', [g, c]));
  const got = facts(root);
  assert.deepEqual(got.map((x) => x.found), [`Change ${c} as a verification target`]);
});

test('TC26: the Plan of a Change that has a record has an identity of its own and is a legitimate verification target', () => {
  const f = base();
  put(f.root, '02-changes/CHG1/gaps/TCp.test.ts', tc('TCp', [f.g, f.plan]));
  assert.deepEqual(facts(f.root), [], 'verifying a distinct Plan guid yields no fact');
});
