/*---
id: TC654
guid: 391799c7-1557-45bb-85b2-2b1e8f332a9d
verifies: [615fa28d-9174-4507-9742-2353cf07c393]
---*/
// Block Case of CHG54: it dies with the Change. The real RELEASES route command judges deliveries by branch name; the confs are the ones the PLAN declares.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const line = join(repo, 'engineering/13-source/github/scripts/route-line.sh');
const put = (root: string, rel: string, text: string) => { mkdirSync(join(root, rel, '..'), { recursive: true }); writeFileSync(join(root, rel), text); };
const tree = (confs: Record<string, string>) => {
  const root = mkdtempSync(join(tmpdir(), 'chg54b-'));
  const pkg = join(repo, 'packages/kaal-releases');
  cpSync(pkg, join(root, 'packages/kaal-releases'), { recursive: true, filter: (s) => s !== join(pkg, 'dist') });
  for (const [f, text] of Object.entries(confs)) put(root, f, text);
  return root;
};
const ask = (root: string, from: string, into: string, paths: string[], sync = false) => {
  writeFileSync(join(root, 'changed.txt'), paths.join('\n') + '\n');
  return spawnSync('bash', [line, ...(sync ? ['--sync'] : []), root, from, into, join(root, 'changed.txt')], { encoding: 'utf8' }).stdout;
};

const releases = 'any -> kaal/releases/* -> main\nmain -> kaal/*/*\n', tests = 'any -> kaal/tests/* -> main\nmain -> kaal/*/*\n';
const t = () => tree({ 'packages/kaal-releases/.kaal/config/release.conf': releases, 'packages/kaal-tests/.kaal/config/release.conf': tests });
const R = 'packages/kaal-releases/x.md';

test('BLK3: exactly three segments ship into main', () => { assert.match(ask(t(), 'kaal/releases/route-fix', 'main', [R]), /route: PASS/); });
test('BLK3: a fourth segment is refused', () => {
  assert.match(ask(t(), 'kaal/releases/a/b', 'main', [R]), /route: FAIL/);
  assert.match(ask(t(), 'kaal/a/b/c', 'main', [R]), /route: FAIL/);
});
test('BLK3: a collector with a fourth segment is refused as a SYNC target', () => { assert.match(ask(t(), 'main', 'kaal/releases/a/b', [R], true), /route: FAIL/); });
