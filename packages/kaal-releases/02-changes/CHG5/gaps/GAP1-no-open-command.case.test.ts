/*---
id: TC10
guid: 18435501-f080-439f-8835-d05e3f9c432e
verifies: [0842a220-5dbb-42b7-8104-89d2b9e4e9c6]
---*/
// Change Case of CHG5 (dies with the Change): kaal-releases has an `open` command that lists the releases under <root>/02-releases whose verifying Cases (next to release.md, `verifies` = release guid) are not all GREEN in the Observer report passed in; no verifying Case = open; no report = UNKNOWN. Imports nothing outside node:*. RED until the DO.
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
const G1 = '11111111-1111-4111-8111-111111111111';
const G2 = '22222222-2222-4222-8222-222222222222';
const rel = (id: string, guid: string) => `---\nid: ${id}\nguid: ${guid}\nversion: ${id}\n---\n`;
const cas = (guid: string, verifies: string) => `/*---\nid: TCx\nguid: ${guid}\nverifies: [${verifies}]\n---*/\n`;
const CA = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const CB = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const report = (cases: Record<string, string>) => JSON.stringify({ schema: 'kaal-tests/observer@1', cases, execution: {}, complete: true });
function open(root: string, rep?: string) {
  const args = [cli, 'open', '--root', root];
  if (rep !== undefined) { const f = join(root, 'report.json'); writeFileSync(f, rep); args.push('--report', f); }
  return spawnSync('node', args, { encoding: 'utf8' });
}
const fixture = () => pkg({
  '02-releases/0/0/1/rc.0/release.md': rel('0.0.1-rc.0', G1),
  '02-releases/0/0/1/rc.0/a.test.ts': cas(CA, G1),
  '02-releases/0/0/1/rc.1/release.md': rel('0.0.1-rc.1', G2),
  '02-releases/0/0/1/rc.1/b.test.ts': cas(CB, G2),
});

test('open lists releases whose verifying Cases are not all GREEN', () => {
  const r = open(fixture(), report({ [CA]: 'GREEN', [CB]: 'RED' }));
  assert.equal(r.status, 0);
  assert.match(r.stdout, /0\.0\.1-rc\.1/);
  assert.doesNotMatch(r.stdout, /0\.0\.1-rc\.0/);
});

test('a release with no verifying Case is open', () => {
  const root = pkg({ '02-releases/0/0/1/rc.0/release.md': rel('0.0.1-rc.0', G1) });
  assert.match(open(root, report({})).stdout, /0\.0\.1-rc\.0/);
});

test('open answers UNKNOWN without a report, and for a release id that differs from its folder', () => {
  assert.equal(open(fixture()).status, 2);
  const root = pkg({ '02-releases/0/0/1/rc.1/release.md': rel('0.0.1-rc.2', G1) });
  assert.equal(open(root, report({})).status, 2);
});
