/*---
id: K4
guid: a323d444-a888-47f7-89ad-25722f0eee40
verifies: [588234de-bcd2-472b-adfd-949a708cd88d]
---*/
// the minimal container reference exists and declares change-container and case-placement, and the placement it declares is checked:
// change Cases (verifying gaps and blocks) live in the Change, target Cases live in the solution.
// RED at the C1 amendment: the reference moves to skills/kaal-changes in the DO (BOOTS installs from skills/<name>/). The placement test uses fixtures built at run time and is not RED by itself.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { k2, own } from './conformance.ts';

const standard = join(own, 'skills', 'kaal-changes', 'references', 'change.md');

test('K4: references/change.md exists and declares change-container and case-placement', () => {
  assert.ok(existsSync(standard), 'the reference exists: skills/kaal-changes/references/change.md');
  const head = readFileSync(standard, 'utf8').slice(0, 600);
  assert.match(head, /^declares:\s*\[[^\]]*change-container/m, 'frontmatter declares change-container');
  assert.match(head, /^declares:\s*\[[^\]]*case-placement/m, 'frontmatter declares case-placement');
});

// Packages of one requirement, one gap and two Cases, placed as the contract says (good) or not (bad).
function pkg(placement: 'good' | 'bad'): string {
  const root = mkdtempSync(join(tmpdir(), 'k4-'));
  const [req, gap, targetCase, changeCase] = [randomUUID(), randomUUID(), randomUUID(), randomUUID()];
  const put = (rel: string, text: string) => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), text); };
  const md = (id: string, guid: string, extra = '') => `---\nid: ${id}\nguid: ${guid}\n${extra}---\n`;
  const ts = (id: string, guid: string, verifies: string) => `/*---\nid: ${id}\nguid: ${guid}\nverifies: [${verifies}]\n---*/\n`;
  put('11-requirements/REQ1.md', md('REQ1', req));
  put('02-changes/C1/gaps/G1.md', md('G1', gap, `targets: [${req}]\n`));
  // good: the target Case is in the solution and verifies the requirement; the change Case is in the Change and verifies the gap.
  // bad: the target Case sits in the Change, and the change Case sits in the solution.
  put(placement === 'good' ? '11-requirements/test-cases/T1.test.ts' : '02-changes/C1/gaps/T1.test.ts', ts('T1', targetCase, req));
  put(placement === 'good' ? '02-changes/C1/gaps/G1.test.ts' : '11-requirements/test-cases/G1.test.ts', ts('TG1', changeCase, gap));
  return root;
}

test('K4: the declared placement holds for a placed package and is violated by a misplaced one', () => {
  assert.deepEqual(k2(pkg('good')), [], 'change Cases in the Change and target Cases in the solution conform');
  assert.equal(k2(pkg('bad')).length, 2, 'a target Case in the Change and a change Case in the solution are both flagged');
});
