/*---
id: TC4
guid: 3cfe0a82-5d08-4e5d-b61f-382c0a0e3bbb
verifies: [1fd37fa5-176c-4b66-90b9-29829b6aa616]
---*/
// Pass criterion: Declared, wired, active and demonstrated are reported separately; wiring alone leaves active and demonstrated UNKNOWN; only explicit observed facts in found evidence yield them, a mere mention stays UNKNOWN; unreadable files are named and never positive; the live platform state is UNKNOWN.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codes, declare, guards, point, workspace } from './support.ts';

test('declared, wired, active and demonstrated are separate facts', () => {
  const dir = workspace({
    'guards.json': declare(
      point('P-wired', 'admission', 'into hotfixing', ['c'], { wiring: ['wiring/ok.yml'] }),
      point('P-declared-only', 'exit', 'into main', ['c'], { wiring: ['wiring/other.yml'] }),
      point('P-unreadable', 'exit', 'into main', ['c'], { wiring: ['wiring/missing.yml'] }),
      point('P-mentioned', 'exit', 'into main', ['c'], {
        wiring: ['wiring/ok.yml'], activation: ['evidence/mention.json'], demonstration: ['evidence/mention.json'],
      }),
      point('P-evidenced', 'exit', 'into main', ['c'], {
        wiring: ['wiring/ok.yml'], activation: ['evidence/state.json'], demonstration: ['evidence/run.json'],
      }),
    ),
    'wiring/ok.yml': 'uses: protection P-wired\nuses: protection P-evidenced',
    'wiring/other.yml': 'uses: protection P-undeclared',
    'evidence/state.json': '{"point":"P-evidenced","observed":"active"}',
    'evidence/run.json': '{"point":"P-evidenced","observed":"protected"}',
    'evidence/mention.json': '{"note":"P-mentioned was discussed"}',
  });
  const { detail } = guards(['register', dir]);
  assert.ok(detail, 'a result is printed');
  const by = (id: string) => detail.points.find((p: any) => p.id === id);
  assert.equal(by('P-wired').declared, true);
  assert.equal(by('P-wired').wired, true);
  assert.equal(by('P-wired').active, 'UNKNOWN', 'wiring alone does not establish activation');
  assert.equal(by('P-wired').demonstrated, 'UNKNOWN');
  assert.equal(by('P-declared-only').wired, false);
  assert.equal(by('P-unreadable').wired, false);
  assert.ok(JSON.stringify(detail.problems).includes('missing.yml'), 'the unreadable wiring file is named');
  assert.ok(JSON.stringify(detail.referencedUndeclared).includes('P-undeclared'), 'a reference to an undeclared point is a fact');
  assert.equal(by('P-mentioned').active, 'UNKNOWN', 'a mere mention is inconclusive');
  assert.equal(by('P-mentioned').demonstrated, 'UNKNOWN');
  assert.equal(by('P-evidenced').active, true);
  assert.equal(by('P-evidenced').demonstrated, true);
  assert.ok(by('P-wired').live === undefined || by('P-wired').live === 'UNKNOWN', 'the live platform state is not claimed');
});
