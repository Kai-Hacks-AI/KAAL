// Case engineering/T2245 tests: engineering/F276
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
export const id = 'engineering/T2245';
export const tests = ['engineering/F276'];
export const title = 'the engineering lane over a root with a registered planned RED .test.mjs passes only under a passing PLAN authorization (absent or failed PLAN does not pass), names the held id and observes the Case RED: not skipped, not GREEN';
export async function run() {
  assert.ok(existsSync(LANE), 'engineering/lanes/cases-lane.mjs does not exist');
  const root = mkdtempSync(join(tmpdir(), 'cases-lane-'));
  try {
    put(root, 'demo/00-changes/C1-a/T9001.test.mjs', caseFile('demo/T9001', RED));
    register(root, ['demo/T9001']);
    const auth = (facts) => put(root, 'authorization.json', JSON.stringify({ schema: 'kaal-engineering/plan-authorization@1', changes: facts }));
    const withAuth = () => { const r = spawnSync(process.execPath, [LANE, '--root', root, '--authorization', join(root, 'authorization.json')], { encoding: 'utf8', timeout: 120000 }); return { status: r.status, out: `${r.stdout}${r.stderr}` }; };
    // An open Change with a valid reference but no PLAN authorization fact is UNKNOWN, never a pass; a failed PLAN is a finding.
    let r = lane(root);
    assert.equal(r.status, 1, `registration without a PLAN authorization fact must not pass:\n${r.out}`);
    assert.ok(r.out.includes('unauthorized:demo/T9001'), `the finding names the unauthorized registration:\n${r.out}`);
    auth({ 'demo/C1': 'fail' });
    r = withAuth();
    assert.equal(r.status, 1, `a failed PLAN does not authorize:\n${r.out}`);
    assert.ok(r.out.includes('unauthorized:demo/T9001'), 'the failed PLAN is named');
    // The contrast: an explicitly authorized PLAN holds the planned RED.
    auth({ 'demo/C1': 'pass' });
    const { status, out } = withAuth();
    assert.equal(status, 0, `a registered planned RED under a passing PLAN passes the lane:\n${out}`);
    assert.ok(out.includes('held (planned RED): demo/T9001'), `the held id is named:\n${out}`);
    assert.match(out, /"RED":1/, `the Case is observed RED, not skipped:\n${out}`);
    assert.match(out, /findings 0/, 'no finding');
    // A registration alone authorizes nothing: once the Change is closed (act.md), the same entry no longer holds the RED.
    put(root, 'demo/00-changes/C1-a/act.md', '# act\n');
    const closed = withAuth();
    assert.equal(closed.status, 1, `a registration in a closed Change is not an authorization:\n${closed.out}`);
    assert.ok(closed.out.includes('closed:demo/T9001'), `the finding names the closed registration:\n${closed.out}`);
    // An entry whose reference is not the Change it sits in is invalid input, not a pass.
    rmSync(join(root, 'demo/00-changes/C1-a/act.md'));
    put(root, 'demo/00-changes/C1-a/planned-red.json', JSON.stringify({ schema: 'kaal-change/planned-red@1', entries: [{ id: 'demo/T9001', reference: 'demo/C9' }] }));
    assert.equal(withAuth().status, 2, 'a foreign reference is invalid input');
  } finally { rmSync(root, { recursive: true, force: true }); }
}
