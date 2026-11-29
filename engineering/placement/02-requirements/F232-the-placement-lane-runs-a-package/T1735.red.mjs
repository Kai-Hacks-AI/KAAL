// Case engineering/T1735 tests: engineering/F232
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const LANE = join(repo, 'engineering/placement/lane/lane.mjs');
export const id = 'engineering/T1735';
export const tests = ['engineering/F232'];
export const title = "the placement lane, over the planned-red.json its Changes keep in their own folders, passes only when an open Change's planned Case is observed RED and every other Case passes";
const put = (root, path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
const PARK = (body) => `export const id = 'controls/T9'; export const tests = ['controls/F9']; export const title = 't'; export function run() { ${body} }\n`;
const RED = PARK("throw Object.assign(new Error('expected'), { code: 'ERR_ASSERTION' });");
const RED_BY_ASSERT = "import assert from 'node:assert/strict';\nexport const id = 'controls/T9'; export const tests = ['controls/F9']; export const title = 't'; export function run() { assert.equal(1, 2); }\n";
const GREEN = PARK('');
const ERR = PARK("throw new Error('before the assertion');");
const OTHER_RED = "import assert from 'node:assert/strict';\nimport { describe, it } from 'node:test'; describe('Cases', () => it('other', () => assert.equal(1, 2)));\n";
const OTHER_GREEN = "import { describe, it } from 'node:test'; describe('Cases', () => it('other', () => {}));\n";
// A fixture package: the Change C900 plans T9 in its own folder; test/fixture.test.mjs is a plain Case file.
const lane = ({ parked = RED_BY_ASSERT, listed = true, act = false, planned, test = OTHER_GREEN, reference = 'T9.red.mjs', entryId = 'controls/T9' }) => {
  const root = mkdtempSync(join(tmpdir(), 'lane-'));
  try {
    put(root, '00-changes/C900-a/C900.md', '---\nid: controls/C900\ntitle: a\n---\n');
    if (act) put(root, '00-changes/C900-a/act.md', 'done\n');
    put(root, '00-changes/C900-a/T9.red.mjs', parked);
    if (listed) put(root, '00-changes/C900-a/planned-red.json', planned ?? JSON.stringify({ schema: 'kaal-change/planned-red@1', entries: [{ id: entryId, reference }] }));
    put(root, 'test/fixture.test.mjs', test);
    const r = spawnSync(process.execPath, [LANE, '--root', root], { encoding: 'utf8', timeout: 120000 });
    return { status: r.status, out: `${r.stdout}${r.stderr}` };
  } finally { rmSync(root, { recursive: true, force: true }); }
};
export async function run() {
  assert.ok(existsSync(LANE), 'engineering/placement/lane/lane.mjs is absent');
  const held = lane({});
  assert.equal(held.status, 0, held.out); assert.ok(held.out.includes('controls/T9'), 'the held Case is named'); assert.match(held.out, /controls\/C900/, 'its Change is named');
  const green = lane({ parked: GREEN });
  assert.equal(green.status, 1); assert.match(green.out, /green:/, 'a planned Case that passes early fails the lane');
  const err = lane({ parked: ERR });
  assert.equal(err.status, 1); assert.match(err.out, /error:/, 'an error before the assertion fails the lane');
  const unlisted = lane({ listed: false, test: OTHER_RED });
  assert.equal(unlisted.status, 1); assert.match(unlisted.out, /red:/, 'a red Case nobody planned fails the lane');
  const absent = lane({ reference: 'T10.red.mjs' });
  assert.equal(absent.status, 1); assert.match(absent.out, /absent:/, 'an entry whose parked file is not there fails the lane');
  const outside = lane({ reference: '../T9.red.mjs' });
  assert.equal(outside.status, 1); assert.match(outside.out, /outside:/, 'a reference that leaves the Change folder fails the lane');
  const mismatch = lane({ entryId: 'controls/T8' });
  assert.equal(mismatch.status, 1); assert.match(mismatch.out, /mismatch:/, 'a parked file that holds another Case than the entry names fails the lane');
  const closed = lane({ act: true });
  assert.equal(closed.status, 1); assert.match(closed.out, /closed:/, 'an entry still held by a Change that has its ACT fails the lane');
  const bad = spawnSync(process.execPath, [LANE, '--root', '/nonexistent-root-for-lane', 'x.test.mjs'], { encoding: 'utf8', timeout: 60000 });
  assert.equal(bad.status, 2, 'invalid input is exit 2, never a pass');
  const broken = lane({ planned: '{' });
  assert.equal(broken.status, 2, 'a planned-red.json that is not JSON is exit 2, never read as empty');
}
