/*---
id: TC12
guid: 0871dcf2-05a9-4041-b5d8-6b64432f4d41
verifies: [cc67735a-e066-4189-bc93-f1d514364c86]
---*/
import assert from 'node:assert/strict';
import { mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { run, lastResult, conformance, validatorAvailable } from './fixtures/command.ts';
import { copyOf, laserSkill, validEvals } from './fixtures/laser-skills.ts';

const LINK = (path: string): string => `# Demo\n\nSee [it](${path}).\n`;
const codes = (r: { stdout: string }): string[] => (lastResult(r.stdout)?.diagnostics ?? []).map((d) => d.code);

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

test('REQ4: a missing location is an ERROR execution, never PASS', () => {
  const r = run(['verify', 'skill', '/nonexistent/skill-folder']);
  assert.equal(lastResult(r.stdout)?.execution, 'ERROR');
  assert.equal(lastResult(r.stdout)?.outcome, undefined);
});

test('REQ4: the same Skill verifies identically wherever it sits', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const dir = laserSkill(validEvals, '# Demo\n\nSee [it](evals/files/in.txt).\n');
  const here = lastResult(run(['verify', 'skill', dir]).stdout);
  const there = lastResult(run(['verify', 'skill', copyOf(dir)]).stdout);
  assert.equal(here?.outcome, 'PASS');
  assert.deepEqual(there, here, 'the verdict does not depend on the location');
  const bad = laserSkill({}, '# Demo\n\nSee [x](references/missing.md).\n');
  const a = lastResult(run(['verify', 'skill', bad]).stdout);
  const b = lastResult(run(['verify', 'skill', copyOf(bad)]).stdout);
  assert.equal(a?.outcome, 'FAIL');
  assert.deepEqual(b, a, 'a broken Skill fails the same way in another place');
});

test('REQ4: containment is real, a symlink or an outside path cannot pass for a file inside the Skill', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const outside = mkdtempSync(join(tmpdir(), 'guides-outside-'));
  writeFileSync(join(outside, 'secret.md'), '# outside\n');
  const evalsNaming = (file: string): string => JSON.stringify({ skill_name: 'demo', evals: [{ id: 1, prompt: 'Do the thing.', files: [file] }] });
  const outsideLinked = (dir: string, path: string, target: string): string => { symlinkSync(target, join(dir, path)); return dir; };
  const broken = [
    ['LINK_ESCAPES', outsideLinked(laserSkill({}, LINK('leak.md')), 'leak.md', join(outside, 'secret.md'))],
    ['LINK_ESCAPES', outsideLinked(laserSkill({}, LINK('refs/secret.md')), 'refs', outside)],
    ['EVAL_FILE_MISSING', outsideLinked(laserSkill({ 'evals/evals.json': evalsNaming('evals/files/in.txt') }), 'evals/files', outside)],
    ['EVAL_FILE_MISSING', laserSkill({ 'evals/evals.json': evalsNaming(join(outside, 'secret.md')) })],
    ['EVAL_FILE_MISSING', laserSkill({ 'evals/evals.json': evalsNaming('../../../../../../../../../../../../' + join(outside, 'secret.md')) })],
  ];
  for (const [code, dir] of broken) {
    const r = run(['verify', 'skill', dir]);
    assert.equal(lastResult(r.stdout)?.outcome, 'FAIL', code + ' ' + dir);
    assert.ok(codes(r).includes(code), code + ' in ' + JSON.stringify(codes(r)));
  }
  // A link inside the Skill that stays inside is not a finding.
  const inside = laserSkill({ 'references/g.md': '# g\n' }, LINK('alias.md'));
  symlinkSync('references/g.md', join(inside, 'alias.md'));
  assert.equal(lastResult(run(['verify', 'skill', inside]).stdout)?.outcome, 'PASS');
});
