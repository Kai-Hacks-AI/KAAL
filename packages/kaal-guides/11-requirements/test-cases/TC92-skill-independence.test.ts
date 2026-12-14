/*---
id: TC92
guid: 5a1f0c52-9d3e-4f0a-8c1b-2f6d4e7a9b31
verifies: [e24a06a0-2a65-4961-9e87-bc45576b589d]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult } from './fixtures/command.ts';
import { laserSkill } from './fixtures/laser-skills.ts';
import { needValidator } from './fixtures/validator.ts';

const codes = (r: { stdout: string }): string[] => (lastResult(r.stdout)?.diagnostics ?? []).map((d) => d.code);
const verdict = (dir: string) => { const r = run(['verify', 'skill', dir]); return { outcome: lastResult(r.stdout)?.outcome, codes: codes(r) }; };

// Each broken Skill carries exactly one reference, so the finding cannot be masked by another one: the verdict names SKILL_REFERENCE and nothing else.
const reaching: [string, () => string][] = [
  ['a path into another Skill in SKILL.md', () => laserSkill({}, '# Demo\n\nRun `skills/other/scripts/check.js` first.\n')],
  ['a path into another Skill under .claude in SKILL.md', () => laserSkill({}, '# Demo\n\nUse the helper in .claude/skills/other/SKILL.md.\n')],
  ['a path into another Skill in a script', () => laserSkill({ 'scripts/run.js': "const helper = '.agents/skills/other/scripts/h.js';\n" })],
  ['a relative import leaving the Skill folder in a script', () => laserSkill({ 'scripts/run.js': "import '../../other/x.js';\n" })],
  ['a relative path leaving the Skill folder in a plain instruction', () => laserSkill({}, '# Demo\n\nRead `../../other/notes.md` before you start.\n')],
  ['a Markdown link leaving the Skill folder in a reference file', () => laserSkill({ 'references/guide.md': '# Guide\n\nSee [the other Skill](../../other/SKILL.md).\n' })],
];
for (const [name, build] of reaching) {
  test('REQ20: ' + name + ' fails with SKILL_REFERENCE alone', (context) => {
    if (!needValidator(context)) return;
    const dir = build();
    const v = verdict(dir);
    assert.equal(v.outcome, 'FAIL', dir + ' ' + JSON.stringify(v.codes));
    assert.deepEqual(v.codes, ['SKILL_REFERENCE'], 'only the reference is found, nothing masks it');
  });
}

test('REQ20: a self-contained Skill passes, including one that names an input work product or its own directory', (context) => {
  if (!needValidator(context)) return;
  const independent = [
    laserSkill({}, '# Demo\n\nInput: the file `requirements.md` produced by the requirements step, in the working folder.\n'),
    laserSkill({}, '# Demo\n\nThe Skill is in `skills/demo/`; run `skills/demo/scripts/run.js`.\n'),
    laserSkill({ 'references/guide.md': '# Guide\n\nSee [the notes](notes.md) and [the skill](../SKILL.md).\n', 'references/notes.md': '# n\n', 'scripts/run.js': "import './util.js';\nimport '../references/notes.md';\n", 'scripts/util.js': '' }),
  ];
  for (const dir of independent) {
    const v = verdict(dir);
    assert.equal(v.outcome, 'PASS', dir + ' ' + JSON.stringify(v.codes));
  }
});
