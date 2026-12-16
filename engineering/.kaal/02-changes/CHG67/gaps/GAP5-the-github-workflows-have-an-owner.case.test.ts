/*---
id: TC742
guid: 4ce33b31-b67d-4a9e-94e9-f58969612bd3
verifies: [c2cdf14c-949a-4412-a56a-803f90648fd7]
---*/
// Change Test Case of CHG67: it dies with the Change (the standing Case TC743 carries the same scenarios on). The ownership of the github workflows.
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

const conf = readFileSync(join(repo, 'engineering/.kaal/config/engineering.conf'), 'utf8');
test('engineering.conf lists the three github workflows as Engineering-owned', () => {
  const list = (conf.split('\n').find((l) => /^workflows\s*=/.test(l)) ?? '').split('=')[1]?.trim().split(/\s+/) ?? [];
  for (const f of ['github.yml', 'github-codeql.yml', 'github-dependency-review.yml']) assert.ok(list.includes(f), f);
});
test('the judge reports item 13 PASS for them on this repository', () => {
  const j = JSON.parse(spawnSync('bash', [judgeSh, repo], { encoding: 'utf8' }).stdout);
  for (const f of ['github.yml', 'github-codeql.yml', 'github-dependency-review.yml']) {
    const x = j.findings.find((q: any) => q.workflow === f && q.rule === 'workflow-owner');
    assert.equal(x?.verdict, 'PASS', f);
  }
});
