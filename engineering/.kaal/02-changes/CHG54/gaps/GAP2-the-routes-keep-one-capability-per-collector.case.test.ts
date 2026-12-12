/*---
id: TC651
guid: 35ba98c2-d4b6-4a35-abf2-1f1775ebda29
verifies: [b70b25ea-098a-4b9a-802e-ab3a1c83fc26]
---*/
// Change Test Case of CHG54: it dies with the Change. The real RELEASES route command judges deliveries through route-line.sh, as the CI row runs it.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const line = join(repo, 'engineering/13-source/github/scripts/route-line.sh');
const source = (pkg: string) => join(repo, 'engineering/13-source/packages/config/release.' + pkg + '.conf');
const put = (root: string, rel: string, text: string) => { mkdirSync(join(root, rel, '..'), { recursive: true }); writeFileSync(join(root, rel), text); };
// A main checkout holding the real RELEASES package and the confs of the given packages, placed where item 1 and 2 of the PLAN put them.
const tree = (conf: (pkg: string) => string) => {
  const root = mkdtempSync(join(tmpdir(), 'chg54-'));
  const pkg = join(repo, 'packages/kaal-releases');
  cpSync(pkg, join(root, 'packages/kaal-releases'), { recursive: true, filter: (s) => s !== join(pkg, 'dist') });
  for (const p of ['kaal-releases', 'kaal-tests', 'kaal-guides']) {
    const cap = p.replace(/^kaal-/, ''); const text = conf(p);
    put(root, 'packages/' + p + '/.kaal/config/release.conf', text); put(root, '.kaal/changes/' + cap + '/.kaal/config/release.conf', text);
  }
  return root;
};
const fromSources = (p: string) => { assert.ok(existsSync(source(p)), 'release.' + p + '.conf exists'); return readFileSync(source(p), 'utf8'); };
const ask = (root: string, from: string, into: string, paths: string[], sync = false) => {
  writeFileSync(join(root, 'changed.txt'), paths.join('\n') + '\n');
  return spawnSync('bash', [line, ...(sync ? ['--sync'] : []), root, from, into, join(root, 'changed.txt')], { encoding: 'utf8' }).stdout;
};
const R = 'packages/kaal-releases/x.md', T = 'packages/kaal-tests/x.md';

test('GAP2: a direct pull request into main is refused', () => { assert.match(ask(tree(fromSources), 'feature/x', 'main', [R]), /route: FAIL/); });
test('GAP2: a collector of the capability ships into main', () => {
  assert.match(ask(tree(fromSources), 'kaal/releases/route-fix', 'main', [R]), /route: PASS/);
});
test('GAP2: a pull request into a collector of the capability passes', () => {
  const t = tree(fromSources);
  assert.match(ask(t, 'feature/x', 'kaal/releases/route-fix', [R]), /route: PASS/);
});
test('GAP2: a collector that carries two capabilities is refused, into main and as a pull request into it', () => {
  const t = tree(fromSources);
  assert.match(ask(t, 'kaal/releases/x', 'main', [R, T]), /route: FAIL/);
  assert.match(ask(t, 'feature/x', 'kaal/releases/x', [R, T]), /route: FAIL/);
});
test('GAP2: a collector of another capability and a name with no capability (kaal/<name>) are refused', () => {
  const t = tree(fromSources);
  assert.match(ask(t, 'kaal/tests/x', 'main', [R]), /route: FAIL/);
  assert.match(ask(t, 'kaal/route-fix', 'main', [R]), /route: FAIL/);
});
test('GAP2: eval/<capability> ships its own package into main; eval/a/b and another capability are refused', () => {
  const t = tree(fromSources);
  assert.match(ask(t, 'eval/releases', 'main', [R]), /route: PASS/, 'two levels, own capability');
  assert.match(ask(t, 'eval/a/b', 'main', [R]), /route: FAIL/, 'three levels');
  assert.match(ask(t, 'eval/releases/x', 'main', [R]), /route: FAIL/, 'three levels under the capability');
  assert.match(ask(t, 'eval/tests', 'main', [R]), /route: FAIL/, 'another capability');
  assert.match(ask(t, 'eval/releases', 'main', [R, T]), /route: FAIL/, 'two capabilities');
  assert.match(ask(t, 'eval/x', 'main', [R]), /route: FAIL/, 'eval without a capability');
});
