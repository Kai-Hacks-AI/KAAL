// Case controls/T2004 tests: controls/F261
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2004';
export const tests = ['controls/F261'];
export const title = 'test/cases.test.mjs runs a Case that a planned-red.json lists, and lets it fail, only when KAAL_PLACEMENT_LANE is 1, skips it otherwise, and treats a Case that no register lists the same either way';
const HELD = '02-requirements/F1-held/T1.test.mjs';
const FREE = '02-requirements/F2-free/T2.test.mjs';
const runFixture = (marker) => {
  const dir = mkdtempSync(join(tmpdir(), 't2004-'));
  try {
    mkdirSync(join(dir, 'test'), { recursive: true });
    copyFileSync(join(pkg, 'test/cases.test.mjs'), join(dir, 'test/cases.test.mjs'));
    for (const [p, body] of [[HELD, "export async function run() { throw new Error('held red'); }"], [FREE, 'export async function run() {}']]) {
      mkdirSync(join(dir, p.split('/').slice(0, -1).join('/')), { recursive: true });
      writeFileSync(join(dir, p), body);
    }
    mkdirSync(join(dir, '00-changes/C1-x'), { recursive: true });
    writeFileSync(join(dir, '00-changes/C1-x/planned-red.json'), JSON.stringify({ schema: 'kaal-change/planned-red@1', entries: [{ id: `test/cases.test.mjs > Cases > ${HELD}`, reference: 'x/C1' }] }));
    writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
    const env = { ...process.env };
    delete env.KAAL_PLACEMENT_LANE;
    if (marker !== undefined) env.KAAL_PLACEMENT_LANE = marker;
    const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'test/cases.test.mjs'], { cwd: dir, env, encoding: 'utf8' });
    return { status: r.status, out: r.stdout };
  } finally { rmSync(dir, { recursive: true, force: true }); }
};
export async function run() {
  const on = runFixture('1');
  assert.notEqual(on.status, 0, 'with the marker the held Case did not fail the run');
  assert.match(on.out, new RegExp(`not ok \\d+ - ${HELD.replace(/[.]/g, '\\.')}`), 'with the marker the held Case was not reported as failed');
  assert.doesNotMatch(on.out, /# SKIP/, 'with the marker a Case was skipped');
  assert.match(on.out, new RegExp(`\\nok \\d+ - ${FREE.replace(/[.]/g, '\\.')}|\\n    ok \\d+ - ${FREE.replace(/[.]/g, '\\.')}`), 'with the marker the free Case did not pass');
  for (const marker of [undefined, '', '0', 'true', 'yes']) {
    const off = runFixture(marker);
    assert.equal(off.status, 0, `with the marker ${JSON.stringify(marker)} the run failed`);
    assert.match(off.out, /# SKIP/, `with the marker ${JSON.stringify(marker)} the held Case was not skipped`);
  }
}
