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

test('REQ20: a Skill that reaches into another Skill directory fails with SKILL_REFERENCE, wherever the reference is', (context) => {
  if (!needValidator(context)) return;
  const reaching = [
    laserSkill({}, '# Demo\n\nRun `skills/other/scripts/check.js` first.\n'),
    laserSkill({}, '# Demo\n\nUse the helper in .claude/skills/other/SKILL.md.\n'),
    laserSkill({ 'scripts/run.js': "import '../../other/x.js';\nconst helper = '.agents/skills/other/scripts/h.js';\n" }),
    laserSkill({ 'references/guide.md': '# Guide\n\nSee [the other Skill](../../other/SKILL.md).\n' }),
  ];
  for (const dir of reaching) {
    const v = verdict(dir);
    assert.equal(v.outcome, 'FAIL', dir + ' ' + JSON.stringify(v.codes));
    assert.ok(v.codes.includes('SKILL_REFERENCE'), 'SKILL_REFERENCE in ' + JSON.stringify(v.codes));
  }
});

test('REQ20: a self-contained Skill passes, including one that names an input work product or its own directory', (context) => {
  if (!needValidator(context)) return;
  const independent = [
    laserSkill({}, '# Demo\n\nInput: the file `requirements.md` produced by the requirements step, in the working folder.\n'),
    laserSkill({}, '# Demo\n\nThe Skill is in `skills/demo/`; run `skills/demo/scripts/run.js`.\n'),
    laserSkill({ 'references/guide.md': '# Guide\n\nSee [the notes](notes.md).\n', 'references/notes.md': '# n\n' }),
  ];
  for (const dir of independent) {
    const v = verdict(dir);
    assert.equal(v.outcome, 'PASS', dir + ' ' + JSON.stringify(v.codes));
  }
});
