/*---
id: TC65
guid: 6d1b9e43-7c28-4a5f-8b06-f3a2d5e7c190
verifies: [5c2a8e76-0b94-4d13-a7e5-9f6d1b3c8a40]
---*/
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const SCOPES = ['source', 'changes', 'releases'] as const;
const isCase = (name: string) => /\.test\.[cm]?[jt]s$/.test(name) && !name.includes('node_modules');

test('TC65 verifies CHG27/GAP3: the three scripts are declared and name one runner', () => {
  for (const scope of SCOPES) assert.equal(typeof manifest.scripts?.[`test:${scope}`], 'string', `test:${scope} is declared`);
});

test('TC65 verifies CHG27/GAP3: together the scopes account for every Case, none twice, and changes hold only Change folders', () => {
  const runner = /node\s+(\S+\.ts)/.exec(manifest.scripts['test:source'])?.[1];
  assert.ok(runner, 'test:source names its runner');
  const listed = Object.fromEntries(SCOPES.map(scope => {
    const run = spawnSync(process.execPath, [join(root, runner), '--list', scope], { cwd: root, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    return [scope, JSON.parse(run.stdout) as string[]];
  }));
  const all = readdirSync(root, { recursive: true }).map(String).filter(isCase).sort();
  const union = SCOPES.flatMap(scope => listed[scope]).sort();
  assert.deepEqual(union, all, 'every Case, once');
  for (const name of listed.changes) assert.match(name, /^0[23]-changes\//);
  for (const name of listed.releases) assert.match(name, /^02-releases\//);
  for (const name of listed.source) assert.doesNotMatch(name, /^0[23]-(changes|releases)\//);
});
