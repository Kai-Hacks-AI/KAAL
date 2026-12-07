/*---
id: TC12
guid: 0871dcf2-05a9-4041-b5d8-6b64432f4d41
verifies: [cc67735a-e066-4189-bc93-f1d514364c86]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult, conformance, validatorAvailable } from './fixtures/command.mjs';
import { consumer, laserSkill, validEvals } from './fixtures/laser-skills.mjs';

const LINK = (path) => `# Demo\n\nSee [it](${path}).\n`;
const codes = (r) => (lastResult(r.stdout)?.diagnostics ?? []).map((d) => d.code);

test('REQ4: valid Skills pass, whatever optional folders they have', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const skills = [
    laserSkill(),
    laserSkill({ 'scripts/run.mjs': '', 'libs/x.mjs': '', 'assets/a.txt': 'a', 'references/g.md': '# g\n', ...validEvals }, LINK('references/g.md')),
    laserSkill({ 'notes/n.md': 'n' }),
  ];
  for (const dir of skills) {
    const r = run(['verify', 'skill', dir]);
    const result = lastResult(r.stdout);
    assert.equal(result?.execution, 'COMPLETED', dir);
    assert.equal(result?.outcome, 'PASS', dir + ' ' + JSON.stringify(result?.diagnostics));
    const c = conformance(r);
    if (!c) return context.todo('UNKNOWN: kaal-shares check is not available');
    assert.equal(c.result?.outcome, 'PASS');
  }
});

test('REQ4: each broken rule fails with its own diagnostic', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const broken = [
    ['EVALS_INVALID', laserSkill({ 'evals/evals.json': '{not json' })],
    ['EVALS_INVALID', laserSkill({ 'evals/evals.json': JSON.stringify({ evals: [] }) })],
    ['EVAL_FILE_MISSING', laserSkill({ 'evals/evals.json': validEvals['evals/evals.json'] })],
    ['EVALS_LAYOUT', laserSkill({ ...validEvals, 'evals/runs/1/run.json': '{}' })],
    ['LINK_ESCAPES', laserSkill({}, LINK('../outside.md'))],
    ['LINK_BROKEN', laserSkill({}, LINK('references/missing.md'))],
  ];
  for (const [code, dir] of broken) {
    const r = run(['verify', 'skill', dir]);
    const result = lastResult(r.stdout);
    assert.equal(result?.execution, 'COMPLETED', code);
    assert.equal(result?.outcome, 'FAIL', code);
    assert.ok(codes(r).includes(code), code + ' in ' + JSON.stringify(codes(r)));
  }
});

test('REQ4: the target is a pointer the consumer\'s declaration resolves', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const a = consumer('demo', {}, '# Demo\n', 'skills/demo');
  const b = consumer('demo', {}, '# Demo\n', 'elsewhere/deeper/demo');
  for (const c of [a, b]) {
    const result = lastResult(run(['verify', 'skill', 'demo'], {}, c.dir).stdout);
    assert.equal(result?.execution, 'COMPLETED', c.skill);
    assert.equal(result?.outcome, 'PASS', c.skill);
  }
  const broken = consumer('demo', {}, '# Demo\n\nSee [it](references/missing.md).\n');
  assert.equal(lastResult(run(['verify', 'skill', 'demo'], {}, broken.dir).stdout)?.outcome, 'FAIL');
});

test('REQ4: an unresolved pointer is an ERROR execution, never PASS', () => {
  const c = consumer('demo');
  const r = run(['verify', 'skill', 'nothing-declared'], {}, c.dir);
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'ERROR');
  assert.ok((result?.diagnostics ?? []).some((d) => d.code === 'TARGET_UNRESOLVED'));
});
