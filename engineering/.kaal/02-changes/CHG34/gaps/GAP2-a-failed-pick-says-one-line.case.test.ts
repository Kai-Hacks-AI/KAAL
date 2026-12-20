/*---
id: TC611
guid: 02a4d04e-1dca-4397-91ed-9b18ea64091b
verifies: [8b56fe52-4ab8-4eba-9f6a-643f4f664c2f]
---*/
// Change Case of CHG34: it dies with the Change. It runs the script on synthetic Pick results and reads the workflow source.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = new URL('../../../../13-source/github/workflows/', import.meta.url);
const script = new URL('../scripts/pick-line.sh', dir).pathname;
const run = (content: string | null) => {
  const f = join(mkdtempSync(join(tmpdir(), 'chg34-')), 'pick.json');
  if (content !== null) writeFileSync(f, content);
  const r = spawnSync('bash', [script, 'kaal-releases', f], { encoding: 'utf8' });
  return { status: r.status, out: r.stdout.trimEnd(), err: r.stderr };
};

test('GAP2: the script exists beside standard.md', () => assert.ok(existsSync(script)));

test('GAP2: a failed Pick is one line with the package, the verdict and the findings', () => {
  const r = run(JSON.stringify({ verdict: 'needs-fix', findings: ['The tarball is missing README.md', 'The tarball is missing skills/kaal-releases/SKILL.md'] }));
  assert.equal(r.out, 'Pick kaal-releases: needs-fix (The tarball is missing README.md; The tarball is missing skills/kaal-releases/SKILL.md) → skill kaal-packages');
  assert.equal(r.status, 1);
});

test('GAP2: a ready Pick is one line and exit 0', () => {
  const r = run(JSON.stringify({ verdict: 'ready-to-pack', findings: [] }));
  assert.equal(r.out, 'Pick kaal-releases: ready-to-pack');
  assert.equal(r.status, 0);
});

test('GAP2: no readable result is UNKNOWN, never ready', () => {
  for (const c of [null, 'not json', '{}']) {
    const r = run(c);
    assert.equal(r.out, 'Pick kaal-releases: UNKNOWN (no readable result) → skill kaal-packages');
    assert.equal(r.status, 1);
  }
});

test('GAP2: the workflow uses the script and stops on its line', () => {
  const src = readFileSync(new URL('kaal-releases.yml', dir), 'utf8');
  assert.match(src, /pick-line\.sh kaal-releases/);
});
