/*---
id: TC3
guid: 667f4bca-c1a6-4364-9624-1ab8a10c94d6
verifies: [d354bff7-4507-4406-8e92-8da53f1ed0f4]
---*/
// The documented public check reports facts (rule, element, found, expected) and never a verdict, and reads without running a Case.
// RED at this PLAN until the check exists. Fixtures are built at run time.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import * as publicCheck from '../13-source/skills/kaal-changes/libs/check.ts';

const reference = '---\nid: change\nguid: ' + randomUUID() + '\ndeclares: [change-container, element-identity, case-placement]\n---\n';
const md = (id: string) => `---\nid: ${id}\nguid: ${randomUUID()}\n---\n`;
function pkg(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'tc3-'));
  for (const [f, id] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), md(id)); }
  return root;
}

test('TC3: each fact names rule, element, found and expected, and carries no verdict', () => {
  const facts = publicCheck.check(pkg({ '02-changes/C1/plan.md': 'C1' }));
  assert.ok(facts.length > 0, 'a non-conforming Change yields facts');
  for (const f of facts) {
    assert.deepEqual(Object.keys(f).sort(), ['element', 'expected', 'found', 'rule'], 'a fact has exactly these fields');
    assert.match(f.rule, /^REQ(?:[4-7]|14)$/);
  }
});

test('TC3: a missing reference is reported as a fact (found missing), not omitted and not judged', () => {
  const facts = publicCheck.check(pkg({ '02-changes/CHG1/plan.md': 'CHG1' }));
  const missing = facts.filter((f) => f.rule === 'REQ5');
  assert.equal(missing.length, 1, 'the absence of the reference is reported');
  assert.equal(missing[0].found, 'missing');
  assert.match(missing[0].expected, /^the reference declaring /);
});

test('TC3: a reference that declares too little is reported as a fact', () => {
  const root = pkg({ '02-changes/CHG1/plan.md': 'CHG1' });
  mkdirSync(join(root, 'skills', 'kaal-changes', 'references'), { recursive: true });
  writeFileSync(join(root, 'skills', 'kaal-changes', 'references', 'change.md'), '---\nid: change\nguid: ' + randomUUID() + '\ndeclares: [change-container]\n---\n');
  const f = publicCheck.check(root).find((x) => x.rule === 'REQ5')!;
  assert.notEqual(f.found, f.expected);
});

test('TC3: a conforming package yields no fact that differs', () => {
  const root = pkg({ '02-changes/CHG1/change.md': 'CHG1', '02-changes/CHG1/plan.md': 'PLN1', '02-changes/CHG1/gaps/GAP1-a.md': 'GAP1' });
  mkdirSync(join(root, 'skills', 'kaal-changes', 'references'), { recursive: true });
  writeFileSync(join(root, 'skills', 'kaal-changes', 'references', 'change.md'), reference);
  const facts = publicCheck.check(root);
  assert.deepEqual(facts.filter((f) => f.found !== f.expected), []);
});
