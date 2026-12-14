/*---
id: TC647
guid: 64ccaa30-d1db-480e-8ea9-a3d5651b14f4
verifies: [8b22c9e9-262f-47e8-a440-e6d8273bdd9e]
---*/
// Change Test Case of CHG52: it dies with the Change. The real RELEASES route command judges a delivery through route-line.sh, as the CI row runs it.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const line = join(repo, 'engineering/13-source/github/scripts/route-line.sh');

for (const [folder, name] of [['githooks', 'release.githooks.conf']]) {
  test('GAP2: the route locks .' + folder + '/', () => {
    const src = join(repo, 'engineering/13-source', folder, 'config', name);
    assert.ok(existsSync(src), name + ' exists');
    const root = mkdtempSync(join(tmpdir(), 'chg53-'));
    const pkg = join(repo, 'packages/kaal-releases');
    cpSync(pkg, join(root, 'packages/kaal-releases'), { recursive: true, filter: (s) => s !== join(pkg, 'dist') });
    mkdirSync(join(root, '.' + folder, '.kaal/config'), { recursive: true });
    writeFileSync(join(root, '.' + folder, '.kaal/config/release.conf'), readFileSync(src, 'utf8'));
    const ask = (from: string, into: string) => {
      writeFileSync(join(root, 'changed.txt'), '.' + folder + '/pre-push\n');
      return spawnSync('bash', [line, root, from, into, join(root, 'changed.txt')], { encoding: 'utf8' }).stdout;
    };
    assert.match(ask('feature/x', 'main'), /route: FAIL/, 'a change from any branch is refused');
    assert.match(ask('wire/x', 'main'), /route: PASS/, 'a wire branch is accepted');
    assert.match(ask('main', 'kaal/engineering/x'), /route: PASS/, 'main into a collector is accepted');
  });
}
