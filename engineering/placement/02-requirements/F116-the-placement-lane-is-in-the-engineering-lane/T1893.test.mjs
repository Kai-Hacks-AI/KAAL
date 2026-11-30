// Case engineering/T1893 tests: engineering/F116
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const LANE = 'engineering/placement/lane/lane.mjs';
export const id = 'engineering/T1893';
export const tests = ['engineering/F116'];
export const title = 'the Engineering lane runs the placement lane over the controls package, whose Changes keep their own registers, and that run passes on this tree';
export async function run() {
  const json = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8'));
  assert.ok(json.scripts['test:engineering'].includes(LANE), `test:engineering does not run ${LANE}`);
  assert.ok(!existsSync(join(repo, 'engineering/controls/plan-register.json')), 'a central register is back: each Change keeps its own in its folder');
  const r = spawnSync(process.execPath, [join(repo, LANE)], { cwd: repo, encoding: 'utf8', timeout: 240000 });
  assert.equal(r.status, 0, `the placement lane over the controls package did not pass: ${r.stdout}${r.stderr}`);
  assert.match(r.stdout, /observed \{.*\}; held \d+; findings 0/, 'the lane did not print what it observed');
}
