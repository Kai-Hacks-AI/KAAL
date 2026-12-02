// Case engineering/T2246 tests: engineering/F276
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
export const id = 'engineering/T2246';
export const tests = ['engineering/F276'];
export const title = 'an unregistered RED fails as a new finding, a registered Case observed GREEN fails as stale, and a Case that did not run is UNKNOWN, never a pass';
export async function run() {
  assert.ok(existsSync(LANE), 'engineering/lanes/cases-lane.mjs does not exist');
  const root = mkdtempSync(join(tmpdir(), 'cases-lane-'));
  try {
    put(root, 'demo/00-changes/C1-a/T9001.test.mjs', caseFile('demo/T9001', RED));
    let r = lane(root);
    assert.equal(r.status, 1, `an unregistered RED fails:\n${r.out}`);
    assert.ok(r.out.includes('demo/T9001'), 'the finding names the Case');
    put(root, 'demo/00-changes/C1-a/T9001.test.mjs', caseFile('demo/T9001', GREEN));
    register(root, ['demo/T9001']);
    r = lane(root);
    assert.equal(r.status, 1, `a registered Case that is GREEN is stale and fails:\n${r.out}`);
    put(root, 'demo/00-changes/C1-a/T9001.test.mjs', 'export const id = "demo/T9001"; throw new Error("did not load");\n');
    r = lane(root);
    assert.notEqual(r.status, 0, `a Case that did not run is never a pass:\n${r.out}`);
    assert.match(r.out, /UNKNOWN/, 'it is named UNKNOWN');
  } finally { rmSync(root, { recursive: true, force: true }); }
}
