/*---
id: TC4
guid: 3cfe0a82-5d08-4e5d-b61f-382c0a0e3bbb
verifies: [1fd37fa5-176c-4b66-90b9-29829b6aa616]
---*/
// Pass criterion: Only a point declared active and referenced in the named wiring files is reported active; the other combinations and an unreadable wiring file are reported distinctly, and the live platform state is UNKNOWN.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codes, declare, guards, point, workspace } from './support.ts';

test('active is evidenced, not declared', () => {
  const dir = workspace({
    'guards.json': declare(
      point('P-ok', 'admission', 'into hotfixing', ['c'], { wiring: ['wiring/ok.yml'] }),
      point('P-declared-only', 'exit', 'into main', ['c'], { wiring: ['wiring/other.yml'] }),
      point('P-unreadable', 'exit', 'into main', ['c'], { wiring: ['wiring/missing.yml'] }),
    ),
    'wiring/ok.yml': 'uses: protection P-ok',
    'wiring/other.yml': 'uses: protection P-undeclared',
  });
  const { detail } = guards(['register', dir]);
  assert.ok(detail, 'a result is printed');
  const by = (id: string) => detail.points.find((p: any) => p.id === id);
  assert.equal(by('P-ok').active, true);
  assert.equal(by('P-declared-only').active, false);
  assert.equal(by('P-declared-only').declaredActive, true);
  assert.equal(by('P-unreadable').active, false);
  assert.ok(JSON.stringify(detail.problems).includes('missing.yml'), 'the unreadable wiring file is named');
  assert.ok(JSON.stringify(detail.referencedUndeclared).includes('P-undeclared'), 'a reference to an undeclared point is a fact');
  assert.ok(by('P-ok').live === undefined || by('P-ok').live === 'UNKNOWN', 'the live platform state is not claimed');
});
