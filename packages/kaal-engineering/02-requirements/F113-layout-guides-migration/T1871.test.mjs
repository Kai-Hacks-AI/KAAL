// Case engineering/T1871 tests: engineering/F113
import assert from 'node:assert/strict';
import { GOOD, fixture, judge, findings } from './fixture.mjs';
export const id = 'engineering/T1871';
export const tests = ['engineering/F113'];
export const title = 'the check says where an unnamed folder goes and what an old folder is now called, accepts the root tooling files, and says "no home yet" where there is none';
export async function run() {
  const say = (extra) => { const r = judge(fixture([...GOOD, ...extra])); assert.equal(r.code, 1, `${extra} is not FAIL: ${r.out}`); return findings(r.out); };
  for (const [folder, home] of [['lib', '13-source/lib'], ['src', '13-source/lib'], ['bin', '13-source/bin'], ['docs', '13-source/docs'], ['payload', '13-source/payload'], ['templates', '13-source/templates'], ['scripts', '13-source/scripts'], ['skills', '13-source/skill'], ['test', '13-source/unit-tests'], ['tests', '13-source/unit-tests']]) {
    const f = say([`${folder}/a.mjs`]).find((x) => x.startsWith(`${folder} `));
    assert.ok(f?.includes(home), `${folder} is not told to go to ${home}: ${f}`);
  }
  for (const [old, now] of [['00-changes', '01-changes'], ['01-intent', '10-intent'], ['02-requirements', '11-requirements'], ['03-architecture', '12-architecture'], ['04-test', '13-source/unit-tests'], ['05-src', '13-source'], ['06-defects', '15-defects']]) {
    const f = say([`${old}/a.md`]).find((x) => x.startsWith(`${old} `));
    assert.ok(f?.includes(`old name of ${now}`), `${old} is not named the old name of ${now}: ${f}`);
  }
  const plan = say(['plan/a.md']).find((x) => x.startsWith('plan '));
  for (const c of ['10-intent', '11-requirements', '12-architecture']) assert.ok(plan?.includes(c), `plan does not name ${c}: ${plan}`);
  for (const n of ['capability', 'kaal']) assert.ok(say([`${n}/a.md`]).find((x) => x.startsWith(`${n} `))?.includes('classify by purpose'), `${n} is not left to be classified by purpose`);
  assert.ok(say(['bench/a.mjs']).find((x) => x.startsWith('bench '))?.includes('no home yet'), 'a folder with no home is not said to have none');
  const tooling = judge(fixture([...GOOD, 'tsconfig.json', 'tsconfig.build.json', '.gitignore', '.gitattributes', '.npmignore']));
  assert.equal(tooling.code, 0, `a root tooling file is faulted: ${tooling.out}`);
  assert.equal(judge(fixture([...GOOD, 'build.mjs'])).code, 1, 'an unnamed root file is accepted');
}
