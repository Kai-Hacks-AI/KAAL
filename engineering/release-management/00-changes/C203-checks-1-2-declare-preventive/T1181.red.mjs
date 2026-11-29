// Case release/T1181 tests: CTL23. Amended by release/C203: the record equals its draft plus the one stations line. Executable draft of the amended Case: the DO replaces T1181.test.mjs with this file, unchanged. RED today: the record has no stations line.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, mkdtempSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const RM = join(repo, 'engineering/release-management');
const FINDER = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/find-controls.mjs');
const CHECK = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/check-controls.mjs');
const draft = (name) => readFileSync(join(RM, '00-changes/C101-delivery-control/interface.md'), 'utf8').split(new RegExp(`^## Draft of ${name.replace('.', '\\.')}$`, 'm'))[1].match(/^`````\n([\s\S]*?)\n`````$/m)[1];
const git = (cwd, ...a) => execFileSync('git', ['-C', cwd, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' }).trim();
const CHECKER = 'engineering/change-isolation/check.mjs';
const READER = 'engineering/release-management/05-src/delivery/locations.mjs';
const DECL = 'engineering/release-management/03-architecture/A67-delivery-locations/delivery-locations.json';
const put = (dir, rel, from) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); copyFileSync(join(repo, from ?? rel), join(dir, rel)); };
export const id = 'release/T1181';
export const tests = ['release/CTL23'];
export const title = 'the finder lists release/CTL23 as a detective control that has release/I53, equal to its draft plus the declaration of its stations';
export async function run() {
  assert.ok(existsSync(FINDER), 'the finder is absent');
  const out = JSON.parse(execFileSync(process.execPath, [FINDER, RM], { encoding: 'utf8' }));
  assert.deepEqual(out.refused, [], 'an item was refused');
  const c = out.controls.find((x) => x.id === 'release/CTL23');
  assert.ok(c, 'release/CTL23 is not listed');
  assert.equal(c.type, 'detective');
  assert.deepEqual(c.has, ['release/I53']);
  assert.equal(c.title, 'verify Delivery');
  const real = join(RM, '04-controls/CTL23-verify-delivery/CTL23.md');
  assert.ok(existsSync(real), 'CTL23.md is absent');
  // release/C203 (amendment): the record is its draft plus the one declaration line of the stations; nothing else of it differs.
  const stations = 'stations: [Collecting:detective, Hotfixing:detective, Promoting:detective, Wiring:detective]';
  assert.equal(readFileSync(real, 'utf8'), `${draft('CTL23.md').replace(/\n(evidence:)/, `\n${stations}\n$1`)}\n`, 'CTL23.md differs from its draft plus the stations line');
}
