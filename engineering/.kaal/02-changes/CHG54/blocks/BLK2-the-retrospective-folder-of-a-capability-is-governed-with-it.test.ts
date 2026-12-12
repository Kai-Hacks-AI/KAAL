/*---
id: TC653
guid: 0149f0fe-9511-4b67-95b2-e15194f59349
verifies: [8ce053cf-6dab-470d-bbf1-161828f86c34]
---*/
// Block Case of CHG54: it dies with the Change. The real RELEASES route command judges a pull request that carries a package path and its ACT file.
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

const releases = 'any -> kaal/releases/** -> main\nmain -> kaal/**\n';

test('BLK2: a pull request into a collector carries the package path with its ACT file', () => {
  const t = tree({ 'packages/kaal-releases/.kaal/config/release.conf': releases, '.kaal/changes/releases/.kaal/config/release.conf': releases });
  assert.match(ask(t, 'feature/x', 'kaal/releases/x', ['packages/kaal-releases/x.md', '.kaal/changes/releases/26/12/12/01/act.md']), /route: PASS/);
});
