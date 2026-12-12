/*---
id: TC652
guid: 7260ebc2-af96-41a3-8afe-93adbed401ed
verifies: [dd41f703-7ebf-4d6b-9b5d-ce4d52cee746]
---*/
// Block Case of CHG54: it dies with the Change. The real RELEASES route command judges a SYNC; the confs are the ones the PLAN declares.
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

const releases = 'any -> kaal/releases/** -> main\nmain -> kaal/**\n', tests = 'any -> kaal/tests/** -> main\nmain -> kaal/**\n';

test('BLK1: a SYNC of main into a collector passes whatever main changed in other packages', () => {
  const t = tree({ 'packages/kaal-releases/.kaal/config/release.conf': releases, 'packages/kaal-tests/.kaal/config/release.conf': tests });
  assert.match(ask(t, 'main', 'kaal/releases/x', ['packages/kaal-releases/x.md', 'packages/kaal-tests/x.md'], true), /route: PASS/);
});
test('BLK1: a pull request that is not a SYNC into the same collector still refuses the other capability', () => {
  const t = tree({ 'packages/kaal-releases/.kaal/config/release.conf': releases, 'packages/kaal-tests/.kaal/config/release.conf': tests });
  assert.match(ask(t, 'feature/x', 'kaal/releases/x', ['packages/kaal-releases/x.md', 'packages/kaal-tests/x.md']), /route: FAIL/);
});
