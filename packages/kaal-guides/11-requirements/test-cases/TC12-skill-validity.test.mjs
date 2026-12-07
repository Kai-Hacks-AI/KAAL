/*---
id: TC12
guid: 0871dcf2-05a9-4041-b5d8-6b64432f4d41
verifies: [cc67735a-e066-4189-bc93-f1d514364c86]
---*/
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

test('REQ4: the same Skill verifies identically wherever it sits', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const where = { dist: 'dist/skills/demo', kaal: '.kaal/skills/demo', agents: '.agents/skills/demo', claude: '.claude/skills/demo' };
  const good = consumer('demo', validEvals, '# Demo\n\nSee [it](evals/files/in.txt).\n', 'skills/demo', where);
  const single = (label) => lastResult(run(['verify', 'skill', 'demo@' + label], {}, good.dir).stdout);
  const outcomes = ['source', ...Object.keys(where)].map((label) => single(label));
  for (const r of outcomes) { assert.equal(r?.execution, 'COMPLETED'); assert.equal(r?.outcome, 'PASS'); }
  assert.deepEqual(new Set(outcomes.map((r) => JSON.stringify(r.diagnostics))).size, 1, 'identical in every place');
  const all = lastResult(run(['verify', 'skill', 'demo'], {}, good.dir).stdout);
  assert.equal(all?.outcome, 'PASS', 'a bare name verifies every declared location');
});

test('REQ4: a bare name fails when one location is bad and names it', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const c = consumer('demo', validEvals, '# Demo\n', 'skills/demo', { dist: 'dist/skills/demo' });
  writeFileSync(join(c.dir, 'dist/skills/demo/SKILL.md'), '---\nname: demo\ndescription: A demo.\n---\nSee [x](references/missing.md).\n');
  const result = lastResult(run(['verify', 'skill', 'demo'], {}, c.dir).stdout);
  assert.equal(result?.outcome, 'FAIL');
  assert.ok(JSON.stringify(result?.diagnostics).includes('dist'), 'the failing location is named');
  assert.equal(lastResult(run(['verify', 'skill', 'demo@source'], {}, c.dir).stdout)?.outcome, 'PASS');
});

const targets = (r) => lastResult(r.stdout)?.detail?.targets;

test('REQ4: list skills outputs name@label pairs from the declaration, no paths', (context) => {
  const c = consumer('demo', {}, '# Demo\n', 'skills/demo', { dist: 'dist/skills/demo', kaal: '.kaal/skills/demo' });
  const r = run(['list', 'skills'], {}, c.dir);
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'COMPLETED');
  assert.deepEqual([...(targets(r) ?? [])].sort(), ['demo@dist', 'demo@kaal', 'demo@source']);
  const lines = r.stdout.trimEnd().split('\n').slice(0, -1);
  assert.deepEqual(lines.sort(), ['demo@dist', 'demo@kaal', 'demo@source'], 'one pair per line above the result');
  assert.ok(!r.stdout.includes('skills/demo') && !r.stdout.includes('.kaal/'), 'no path appears in the output');
  const c2 = conformance(r);
  if (!c2) return context.todo('UNKNOWN: kaal-shares check is not available');
  assert.equal(c2.result?.outcome, 'PASS');
});

test('REQ4: selecting by label names no path and an empty selection is UNKNOWN', () => {
  const c = consumer('demo', {}, '# Demo\n', 'skills/demo', { dist: 'dist/skills/demo', kaal: '.kaal/skills/demo' });
  const some = run(['list', 'skills', '--label', 'source', '--label', 'dist'], {}, c.dir);
  assert.deepEqual([...(targets(some) ?? [])].sort(), ['demo@dist', 'demo@source']);
  const none = lastResult(run(['list', 'skills', '--label', 'nowhere'], {}, c.dir).stdout);
  assert.equal(none?.execution, 'COMPLETED');
  assert.equal(none?.outcome, 'UNKNOWN', 'nothing selected is never silently green');
  const nodecl = lastResult(run(['list', 'skills'], {}, mkdtempSync(join(tmpdir(), 'guides-empty-'))).stdout);
  assert.equal(nodecl?.execution, 'ERROR');
});

test('REQ4: verify skills checks the selected locations and aggregates', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const c = consumer('demo', validEvals, '# Demo\n', 'skills/demo', { dist: 'dist/skills/demo', kaal: '.kaal/skills/demo' });
  writeFileSync(join(c.dir, '.kaal/skills/demo/SKILL.md'), '---\nname: demo\ndescription: A demo.\n---\nSee [x](references/missing.md).\n');
  const outcome = (...args) => lastResult(run(['verify', 'skills', ...args], {}, c.dir).stdout)?.outcome;
  assert.equal(outcome('--label', 'source', '--label', 'dist'), 'PASS', 'a PR step that checks only source and dist');
  assert.equal(outcome('--label', 'kaal'), 'FAIL', 'a cron step that checks the installed copy');
  assert.equal(outcome(), 'FAIL', 'everything declared');
  assert.equal(outcome('--label', 'nowhere'), 'UNKNOWN');
});
