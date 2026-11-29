// The shared set-up of the Cases of engineering/F113: the layout check's fixtures (F91), a manifest, a hosting-shaped package, and the two tools run over them.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { GOOD, fixture, judge, findings, template, templatePath, pkg } from '../F91-layout-complete/fixture.mjs';
export { GOOD, fixture, judge, findings, template, templatePath, pkg };
export const scripts = join(pkg, 'skills/kaal-engineering/scripts');
export const reference = join(pkg, 'skills/kaal-engineering/references/package-layout.md');
// A folder with a real manifest in place of the placeholder the F91 fixture writes.
export const withManifest = (files, manifest) => {
  const dir = fixture(files);
  writeFileSync(join(dir, 'package.json'), typeof manifest === 'string' ? manifest : JSON.stringify(manifest));
  return dir;
};
// The shape hosting has today: legacy names, its tests in 04-test, its skill under 05-src, a payload folder, root tooling.
export const HOSTING = ['AGENTS.md', 'README.md', 'package.json', 'tsconfig.json', '.gitignore', '00-changes/C1-x/C1.md', '01-intent/intent.md', '02-requirements/functional/requirements.md', '03-architecture/architecture.md', '04-test/package-check/a.test.mjs', '04-test/engineering-check/build.mjs', '05-src/AGENTS.md', '05-src/skills/kaal-hosting/SKILL.md', '05-src/skills/kaal-hosting/references/r.md', '05-src/skills/kaal-hosting/scripts/s.ts', '06-defects/D1.md', 'kaal/Hosting.md', 'kaal/register.md'];
// Where each of them goes.
export const HOSTING_MOVES = { '00-changes/C1-x/C1.md': '01-changes/C1-x/C1.md', '01-intent/intent.md': '10-intent/intent/intent.md', '02-requirements/functional/requirements.md': '11-requirements/requirements/functional/requirements.md', '03-architecture/architecture.md': '12-architecture/architecture/architecture.md', '04-test/package-check/a.test.mjs': '13-source/unit-tests/package-check/a.test.mjs', '04-test/engineering-check/build.mjs': '13-source/unit-tests/engineering-check/build.mjs', '05-src/skills/kaal-hosting/SKILL.md': '13-source/skill/SKILL.md', '05-src/skills/kaal-hosting/references/r.md': '13-source/skill/references/r.md', '05-src/skills/kaal-hosting/scripts/s.ts': '13-source/scripts/s.ts', '06-defects/D1.md': '15-defects/defects/D1.md', 'kaal/Hosting.md': '13-source/payload/Hosting.md', 'kaal/register.md': '13-source/payload/register.md' };
export const tool = (name, args) => {
  const file = join(scripts, name);
  assert.ok(existsSync(file), `${name} is absent`);
  const r = spawnSync(process.execPath, [file, ...args], { encoding: 'utf8' });
  let json; try { json = JSON.parse(r.stdout); } catch { json = undefined; }
  return { code: r.status, out: r.stdout.trim(), json };
};
export const tracked = (dir) => spawnSync('git', ['-C', dir, 'ls-files'], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
export const text = (p) => readFileSync(p, 'utf8');
