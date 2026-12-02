// Case engineering/T1999 tests: engineering/D5
import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const LANE = join(repo, 'engineering/placement/lane/lane.mjs');
const SUITE = join(repo, 'packages/kaal-controls/test/cases.test.mjs');
export const id = 'engineering/T1999';
export const tests = ['engineering/F232'];
export const title = 'the lane over a controls package built with its real cases.test.mjs observes a registered planned-red Case RED and passes; the lane sets no marker of its own: Testing observes the Case and the lane interprets it';
const CASE = '02-requirements/F900-a/T900.test.mjs';
const put = (root, path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
export async function run() {
  assert.ok(existsSync(LANE) && existsSync(SUITE), 'the lane or the real controls suite is absent');
  const root = mkdtempSync(join(tmpdir(), 'lane-real-'));
  try {
    put(root, 'package.json', JSON.stringify({ type: 'module' }));
    mkdirSync(join(root, 'test'), { recursive: true });
    copyFileSync(SUITE, join(root, 'test/cases.test.mjs'));
    put(root, '00-changes/C900-a/C900.md', '---\nid: controls/C900\ntitle: a\nimplements: [controls/I900]\n---\n');
    put(root, '01-intent/I900-a/I900.md', '---\nid: controls/I900\ntitle: a\n---\n');
    put(root, '02-requirements/F900-a/F900.md', '---\nid: controls/F900\nserves: [controls/I900]\n---\n');
    put(root, CASE, "export const tests = ['controls/F900'];\nimport assert from 'node:assert/strict';\nexport async function run() { assert.equal(1, 2); }\n");
    put(root, '00-changes/C900-a/planned-red.json', JSON.stringify({ schema: 'kaal-change/planned-red@1', entries: [{ id: `test/cases.test.mjs > Cases > ${CASE}`, reference: 'controls/C900' }] }));
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'KAAL_PLACEMENT_LANE' && k !== 'KAAL_TESTING_CASE'));
    const lane = spawnSync(process.execPath, [LANE, '--root', root], { encoding: 'utf8', timeout: 120000, env });
    const out = `${lane.stdout}${lane.stderr}`;
    assert.equal(lane.status, 0, `the lane over the real suite must pass with the held Case observed RED:\n${out}`);
    assert.ok(out.includes(`held (planned RED): test/cases.test.mjs > Cases > ${CASE} [controls/C900]`), `the Case is held: it ran and was observed RED, named with its Change:\n${out}`);
    const counts = JSON.parse(/observed (\{.*?\});/.exec(out)?.[1] ?? 'null');
    assert.deepEqual(counts, { GREEN: 0, RED: 1, UNKNOWN: 0 }, `the run observed the Case RED by its assertion: not skipped, not UNKNOWN, not GREEN:\n${out}`);
    assert.match(out, /findings 0/, 'the lane has no finding');
    const laneSrc = readFileSync(LANE, 'utf8');
    assert.ok(!/KAAL_PLACEMENT_LANE/.test(laneSrc), 'the lane sets or reads a marker of its own: Testing observes, the lane interprets');
  } finally { rmSync(root, { recursive: true, force: true }); }
}
