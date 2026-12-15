/*---
id: TC741
guid: a9d75d1c-c583-406b-845c-8fc975a3307a
verifies: [89d23415-f8f3-47e1-8659-cf886b1fd59a]
---*/
// Change Test Case of CHG67: it dies with the Change (the standing Case TC743 carries the same scenarios on). The artifact and the For agents line.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const scripts = join(repo, 'engineering/13-source/github/scripts');
const render = join(scripts, 'render-judgement.sh');
const judgeSh = join(scripts, 'judge-workflows.sh');
// A fixed judge result of the extended shape: one capability red, one green, one not judged yet, and Engineering rows.
const result = {
  outcome: 'FAIL', revision: 'abc1234', judge: 'def5678',
  counts: { FAIL: 2, UNKNOWN: 1, PASS: 3, findings: 6, capabilities: 3, green: 1 },
  capabilities: [
    { capability: 'kaal-alpha', workflow: 'PASS', conf: 'PASS', shape: 'FAIL', lanes: 'PASS', overall: 'FAIL' },
    { capability: 'kaal-beta', workflow: 'PASS', conf: 'PASS', shape: 'PASS', lanes: 'PASS', overall: 'PASS' },
    { capability: 'kaal-gamma', workflow: 'FAIL', conf: 'FAIL', shape: 'NOT_JUDGED', lanes: 'NOT_JUDGED', overall: 'FAIL' },
  ],
  engineering: [{ workflow: 'codeql.yml', verdict: 'PASS', reason: 'owned by Engineering (engineering.conf)' }, { workflow: 'kaal-publishing.yml', verdict: 'UNKNOWN', reason: 'an || true that cannot be classified' }],
  findings: [
    { capability: 'kaal-alpha', rule: 'item', verdict: 'FAIL', item: 9, standard: { item: 9, link: 'engineering/13-source/github/workflows/standard.md#L19' }, where: { file: '.github/workflows/kaal-alpha.yml', job: null, step: null }, expected: 'the rows of the capability shape by their fixed names', observed: 'no row verify alpha standard', owner: 'kaal-alpha', reason: 'shape' },
    { capability: 'kaal-gamma', rule: 'workflow-missing', verdict: 'FAIL', item: 13, standard: { item: 13, link: 'engineering/13-source/github/workflows/standard.md#L24' }, where: { file: '.github/workflows/kaal-gamma.yml', job: null, step: null }, expected: 'a wired workflow kaal-gamma.yml', observed: 'none', owner: 'kaal-gamma', reason: 'no workflow' },
  ],
};
const run = (r: unknown) => { const d = mkdtempSync(join(tmpdir(), 'chg67-')); writeFileSync(join(d, 'result.json'), JSON.stringify(r)); const x = spawnSync('bash', [render, join(d, 'result.json')], { encoding: 'utf8' }); return { code: x.status, out: x.stdout, err: x.stderr }; };

const src = readFileSync(join(repo, 'engineering/13-source/github/workflows/kaal-engineering.yml'), 'utf8');
test('the row uploads the JSON as the artifact workflow-judgement, with a pinned action', () => {
  const row = src.split('  verify-engineering-workflows:')[1]?.split(/\n  [A-Za-z0-9-]+:\s*\n/)[0] ?? '';
  assert.match(row, /actions\/upload-artifact@[0-9a-f]{40}/);
  assert.match(row, /name:\s*workflow-judgement/);
});
test('the summary ends with the fixed For agents line: artifact, how to fetch it, the standard and the finding fields', () => {
  assert.ok(existsSync(render), 'render-judgement.sh exists');
  const lines = run(result).out.trimEnd().split('\n');
  const last = lines[lines.length - 1];
  assert.match(last, /^For agents:/);
  assert.match(last, /workflow-judgement/); assert.match(last, /gh run download/);
  assert.match(last, /standard\.md/); assert.match(last, /expected/); assert.match(last, /observed/);
  assert.equal(last, run({ ...result, outcome: 'PASS' }).out.trimEnd().split('\n').pop(), 'the line is the same in every run');
});
