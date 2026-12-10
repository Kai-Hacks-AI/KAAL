/*---
id: TC10
guid: 18435501-f080-439f-8835-d05e3f9c432e
verifies: [0842a220-5dbb-42b7-8104-89d2b9e4e9c6]
---*/
// Change Case of CHG5 (dies with the Change): kaal-releases has an `open` command that lists the releases under <root>/02-releases whose release.md has no `delivered:` key, under the SHARES contract. Imports nothing outside node:*. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'kaal-releases.js');

function pkg(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'open-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
const rel = (id: string, extra = '') => `---\nid: ${id}\nguid: 00000000-0000-4000-8000-000000000000\nversion: ${id}\n${extra}---\n`;

test('open lists only releases without delivered:', () => {
  const root = pkg({
    '02-releases/0/0/1/rc.0/release.md': rel('0.0.1-rc.0', 'delivered: 2026-12-09\n'),
    '02-releases/0/0/1/rc.1/release.md': rel('0.0.1-rc.1'),
  });
  const r = spawnSync('node', [cli, 'open', '--root', root], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /0\.0\.1-rc\.1/);
  assert.doesNotMatch(r.stdout, /0\.0\.1-rc\.0/);
});

test('open answers UNKNOWN when a release id differs from its folder', () => {
  const root = pkg({ '02-releases/0/0/1/rc.1/release.md': rel('0.0.1-rc.2') });
  const r = spawnSync('node', [cli, 'open', '--root', root], { encoding: 'utf8' });
  assert.equal(r.status, 2);
});
