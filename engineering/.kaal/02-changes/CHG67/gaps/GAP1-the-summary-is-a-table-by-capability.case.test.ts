/*---
id: TC738
guid: bfc6d9eb-5f96-4bcb-b14f-1b0b460d9f45
verifies: [54994e6c-a35a-4adf-a1cc-3ceb2ed2fcf4]
---*/
// Change Test Case of CHG67: it dies with the Change (the standing Case TC743 carries the same scenarios on). The summary line and the table by capability, rendered from a fixed judge result.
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
  outcome: 'FAIL', revision: 'abc1234', judge: 'def5678', items: [{ item: 1, verdict: 'PASS' }, { item: 9, verdict: 'FAIL' }],
  counts: { FAIL: 2, UNKNOWN: 1, PASS: 3, findings: 6, capabilities: 5, green: 1 },
  capabilities: [
    { capability: 'kaal-alpha', workflow: 'PASS', conf: 'PASS', shape: 'FAIL', lanes: 'PASS', other: 'PASS', overall: 'FAIL' },
    { capability: 'kaal-beta', workflow: 'PASS', conf: 'PASS', shape: 'PASS', lanes: 'PASS', other: 'PASS', overall: 'PASS' },
    { capability: 'kaal-delta', workflow: 'PASS', conf: 'PASS', shape: 'PASS', lanes: 'PASS', other: 'FAIL', overall: 'FAIL' },
    { capability: 'kaal-epsilon', workflow: 'PASS', conf: 'PASS', shape: 'PASS', lanes: 'PASS', other: 'UNKNOWN', overall: 'UNKNOWN' },
    { capability: 'kaal-gamma', workflow: 'FAIL', conf: 'FAIL', shape: 'NOT_JUDGED', lanes: 'NOT_JUDGED', other: 'NOT_JUDGED', overall: 'FAIL' },
  ],
  engineering: [{ workflow: 'codeql.yml', verdict: 'PASS', reason: 'owned by Engineering (engineering.conf)' }, { workflow: 'kaal-publishing.yml', verdict: 'UNKNOWN', reason: 'an || true that cannot be classified' }],
  findings: [
    { capability: 'kaal-alpha', rule: 'item', verdict: 'FAIL', item: 9, standard: { item: 9, link: 'engineering/13-source/github/workflows/standard.md#L19' }, where: { file: '.github/workflows/kaal-alpha.yml', job: null, step: null }, expected: 'the rows of the capability shape by their fixed names', observed: 'no row verify alpha standard', owner: 'kaal-alpha', reason: 'shape' },
    { capability: 'kaal-gamma', rule: 'workflow-missing', verdict: 'FAIL', item: 13, standard: { item: 13, link: 'engineering/13-source/github/workflows/standard.md#L24' }, where: { file: '.github/workflows/kaal-gamma.yml', job: null, step: null }, expected: 'a wired workflow kaal-gamma.yml', observed: 'none', owner: 'kaal-gamma', reason: 'no workflow' },
  ],
};
const run = (r: unknown) => { const d = mkdtempSync(join(tmpdir(), 'chg67-')); writeFileSync(join(d, 'result.json'), JSON.stringify(r)); const x = spawnSync('bash', [render, join(d, 'result.json')], { encoding: 'utf8' }); return { code: x.status, out: x.stdout, err: x.stderr }; };

test('the renderer exists and the first line is the summary line with the counts', () => {
  assert.ok(existsSync(render), 'render-judgement.sh exists');
  const { code, out } = run(result);
  assert.equal(code, 0);
  const first = out.split('\n').find((l) => l.trim() !== '') ?? '';
  assert.match(first, /FAIL/);
  assert.match(first, /1 of 5/, 'how many capabilities are green');
  assert.match(first, /2 FAIL/); assert.match(first, /1 UNKNOWN/); assert.match(first, /3 PASS/);
  assert.match(first, /abc1234/, 'the revision judged');
});
test('the table has one row per capability with traffic lights, and · where nothing is judged', () => {
  const { out } = run(result);
  const row = (n: string) => out.split('\n').find((l) => l.startsWith('| ' + n + ' ')) ?? '';
  assert.match(row('kaal-alpha'), /🟢.*🟢.*🔴.*🟢.*🟢.*🔴/);
  assert.match(row('kaal-beta'), /🟢.*🟢.*🟢.*🟢.*🟢.*🟢/);
  assert.match(row('kaal-delta'), /🟢.*🟢.*🟢.*🟢.*🔴.*🔴/, 'a violation outside shape and lanes turns the capability red');
  assert.match(row('kaal-epsilon'), /🟢.*🟢.*🟢.*🟢.*🟡.*🟡/, 'an UNKNOWN is never green');
  assert.doesNotMatch(row('kaal-epsilon'), /🟢\s*\|\s*$/, 'the overall light of an UNKNOWN is not green');
  assert.match(row('kaal-gamma'), /🔴.*🔴.*·.*·.*·.*🔴/);
  assert.match(out, /codeql\.yml.*🟢/); assert.match(out, /kaal-publishing\.yml.*🟡/);
});
test('a result without the extended fields is not rendered as a pass: the renderer fails', () => {
  assert.ok(existsSync(render), 'render-judgement.sh exists');
  const { code } = run({ outcome: 'PASS', findings: [] });
  assert.equal(code, 3, 'ERROR, not a table of nothing');
});
