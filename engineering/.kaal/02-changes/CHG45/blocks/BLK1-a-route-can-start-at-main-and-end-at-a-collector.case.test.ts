/*---
id: TC631
guid: e8eaed5b-9364-47a3-ac88-d9af51279b5b
verifies: [d393e7f7-7c69-4acb-b4be-c85c561f9207]
---*/
// Block Test Case of CHG45: it dies with the Change. GREEN means the DO may start. It runs the real RELEASES command.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const line = join(repo, 'engineering/13-source/github/scripts/route-line.sh');
const checkout = (conf: string) => {
  const root = mkdtempSync(join(tmpdir(), 'chg45-'));
  const pkg = join(repo, 'packages/kaal-releases');
  cpSync(pkg, join(root, 'packages/kaal-releases'), { recursive: true, filter: (s) => s !== join(pkg, 'dist') });
  mkdirSync(join(root, '.github/.kaal/config'), { recursive: true });
  writeFileSync(join(root, '.github/.kaal/config/release.conf'), conf);
  return root;
};
const ask = (root: string, from: string, into: string, path: string) => {
  writeFileSync(join(root, 'changed.txt'), path + '\n');
  return spawnSync('bash', [line, root, from, into, join(root, 'changed.txt')], { encoding: 'utf8' });
};
const verdict = (r: { stdout: string }) => r.stdout.split('\n').find((l) => l.startsWith('route:')) ?? '';
const CONF = 'any -> wire/* -> main\nmain -> kaal/**\n';

test('BLK1: a delivery from main into a collector fits the sync route', () => {
  assert.match(verdict(ask(checkout(CONF), 'main', 'kaal/engineering/x', '.github/workflows/a.yml')), /^route: PASS/);
});

test('BLK1: another source into a collector is refused for a governed path, and the wire route still holds', () => {
  assert.match(verdict(ask(checkout(CONF), 'feature/x', 'kaal/engineering/x', '.github/workflows/a.yml')), /^route: FAIL/);
  assert.match(verdict(ask(checkout(CONF), 'wire/x', 'main', '.github/workflows/a.yml')), /^route: PASS/);
});
