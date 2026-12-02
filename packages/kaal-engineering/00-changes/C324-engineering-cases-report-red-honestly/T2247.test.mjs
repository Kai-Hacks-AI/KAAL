// Case engineering/T2247 tests: engineering/F276
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const LANE = join(repo, 'engineering/lanes/cases-lane.mjs');
const put = (root, path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
const caseFile = (id, body) => `export const id = '${id}';\nexport const tests = ['demo/F1'];\nexport const title = 'demo';\nimport assert from 'node:assert/strict';\nexport async function run() { ${body} }\n`;
const RED = 'assert.equal(1, 2);'; const GREEN = 'assert.equal(1, 1);';
const register = (root, ids) => put(root, 'demo/00-changes/C1-a/planned-red.json', JSON.stringify({ schema: 'kaal-change/planned-red@1', entries: ids.map((id) => ({ id, reference: 'demo/C1' })) }));
const lane = (root) => { const r = spawnSync(process.execPath, [LANE, '--root', root], { encoding: 'utf8', timeout: 120000 }); return { status: r.status, out: `${r.stdout}${r.stderr}` }; };
export const id = 'engineering/T2247';
export const tests = ['engineering/F276'];
export const title = 'a .red.mjs Case file outside the accepted baseline is a finding, and a baseline entry whose file is gone is a finding';
export async function run() {
  assert.ok(existsSync(LANE), 'engineering/lanes/cases-lane.mjs does not exist');
  const root = mkdtempSync(join(tmpdir(), 'cases-lane-'));
  try {
    put(root, 'demo/00-changes/C1-a/T9002.red.mjs', caseFile('demo/T9002', RED));
    let r = lane(root);
    assert.equal(r.status, 1, `a parked file outside the baseline fails:\n${r.out}`);
    assert.ok(r.out.includes('T9002.red.mjs'), 'the finding names the file');
    rmSync(join(root, 'demo/00-changes/C1-a/T9002.red.mjs'));
    put(root, 'parked-baseline.json', JSON.stringify(['demo/00-changes/C1-a/T9003.red.mjs']));
    r = spawnSync(process.execPath, [LANE, '--root', root, '--parked-baseline', join(root, 'parked-baseline.json')], { encoding: 'utf8', timeout: 120000 });
    assert.equal(r.status, 1, 'a baseline entry whose file is gone must leave the baseline: it fails');
    assert.ok(`${r.stdout}${r.stderr}`.includes('T9003.red.mjs'), 'the finding names the stale entry');
  } finally { rmSync(root, { recursive: true, force: true }); }
}
