/*---
id: TC600
guid: df4c6844-b779-40fa-b7ad-86841e43b250
verifies: [1b23296b-80aa-4061-92ad-a29f19f0b357]
---*/
// Change Case of CHG29: it dies with the Change. It reads the workflow sources and runs the script on synthetic layouts.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = new URL('../../../wiring/workflows/', import.meta.url);
const script = new URL('packages-tool.sh', dir).pathname;

test('GAP1: the script exists, and no workflow names a PACKAGES file or packs PACKAGES itself', () => {
  assert.ok(existsSync(script), 'packages-tool.sh exists beside standard.md');
  for (const f of ['kaal-hosts.yml', 'kaal-guides.yml', 'kaal-publishing.yml']) {
    const path = new URL(f, dir);
    if (!existsSync(path)) continue; // kaal-publishing.yml is on its own collector until the DO of CHG28 lands
    const w = readFileSync(path, 'utf8');
    assert.doesNotMatch(w, /kaal-packages\.mjs|skills\/kaal-packages\/scripts/, f + ': no PACKAGES file is named');
    assert.doesNotMatch(w, /npm pack [^\n]*packages\/kaal-packages/, f + ': PACKAGES is not packed by the workflow');
    assert.match(w, /packages-tool\.sh/, f + ': the rows call the script');
  }
});

const layout = (files: string[]) => {
  const root = mkdtempSync(join(tmpdir(), 'chg29-'));
  for (const f of files) { mkdirSync(join(root, f.split('/').slice(0, -1).join('/')), { recursive: true }); writeFileSync(join(root, f), '// tool\n'); }
  return root;
};
const where = (root: string) => spawnSync('bash', [script, 'which'], { cwd: root, encoding: 'utf8', env: { ...process.env, KAAL_REPO_ROOT: root } });

test('GAP1: the script uses the TypeScript source when the checkout has it, the .mjs scripts when it has those, and is UNKNOWN with neither', () => {
  const ts = where(layout(['packages/kaal-packages/13-source/skills/kaal-packages/scripts/kaal-packages.ts']));
  assert.equal(ts.status, 0, ts.stderr);
  assert.match(ts.stdout, /13-source\/skills\/kaal-packages\/scripts\/kaal-packages\.ts/, 'the TypeScript source is the tool');
  const mjs = where(layout(['packages/kaal-packages/skills/kaal-packages/scripts/kaal-packages.mjs']));
  assert.equal(mjs.status, 0, mjs.stderr);
  assert.match(mjs.stdout, /skills\/kaal-packages\/scripts\/kaal-packages\.mjs/, 'the .mjs script is the tool');
  const both = where(layout(['packages/kaal-packages/13-source/skills/kaal-packages/scripts/kaal-packages.ts', 'packages/kaal-packages/skills/kaal-packages/scripts/kaal-packages.mjs']));
  assert.match(both.stdout, /13-source/, 'when both exist the TypeScript source wins');
  const none = where(layout(['README.md']));
  assert.equal(none.status, 2, 'neither layout is UNKNOWN, exit 2');
});
