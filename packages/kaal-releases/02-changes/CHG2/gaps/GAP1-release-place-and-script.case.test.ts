/*---
id: TC3
guid: c249c0e3-089c-49a9-bb02-1c819371e4ad
verifies: [97b60392-17d6-46c1-be3f-df40a0fcf612]
---*/
// Change Case of CHG2 (dies with the Change): kaal-releases declares test:releases and keeps its own first release, 0.0.1-rc.0, in the convention:
// 02-releases/0/0/1/rc.0/release.md with `id` equal to its SemVer and its folder path, a guid, and a composition that the public command accepts. Imports nothing outside node:*. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const releaseDir = join(pkg, '02-releases', '0', '0', '1', 'rc.0');

test('GAP1: the package declares test:releases', () => {
  const scripts = (JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')) as { scripts?: Record<string, string> }).scripts ?? {};
  assert.ok(scripts['test:releases'], 'package.json declares no test:releases');
});

test('GAP1: its first release sits in the nested place with its version equal to the SemVer and the folder path, and the composition is accepted', () => {
  const text = readFileSync(join(releaseDir, 'release.md'), 'utf8');
  const fm = Object.fromEntries([...(/^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '').matchAll(/^([A-Za-z]+):\s*(.*)$/gm)].map((m) => [m[1], m[2].trim()]));
  assert.equal(fm.version, '0.0.1-rc.0', 'the version is the SemVer of the path 0/0/1/rc.0 (identity is REL<n> since CHG9, never the path)');
  assert.match(fm.guid ?? '', /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  const r = spawnSync('node', [join(pkg, 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js'), 'composition', releaseDir], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});
