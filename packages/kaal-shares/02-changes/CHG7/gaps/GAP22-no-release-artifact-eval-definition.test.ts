/*---
id: TC439
guid: 61d4f0bc-8ac1-4aa8-988b-3c82301dab8e
verifies: [4d5a7df2-6f74-4e00-9df1-125ca0c86541]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG7.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const rh3 = join(pkg, '20-learnings', 'rehearsals', 'RH3');

function targetGuids(): string[] {
  const out: string[] = [];
  const dirs = [join(pkg, '11-requirements')];
  const changes = join(pkg, '02-changes');
  for (const c of readdirSync(changes)) dirs.push(join(changes, c, '11-requirements'));
  for (const d of dirs) {
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d)) {
      if (!/^(REQ|NFR)\d+\.md$/.test(f)) continue;
      const m = /^guid:\s*(\S+)/m.exec(readFileSync(join(d, f), 'utf8'));
      if (m) out.push(m[1]);
    }
  }
  return out.sort();
}
function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
}

test('GAP22: the definition has one row per SHARES target, three arms and the UNKNOWN rule', () => {
  assert.ok(existsSync(join(rh3, 'evals.json')), 'RH3/evals.json exists');
  assert.ok(existsSync(join(rh3, 'RH3.md')), 'RH3/RH3.md exists');
  const d = JSON.parse(readFileSync(join(rh3, 'evals.json'), 'utf8'));
  assert.deepEqual(Object.keys(d.arms).sort(), ['A', 'B', 'P']);
  assert.equal(typeof d.unknown, 'string');
  assert.deepEqual(Object.values<any>(d.rows).map((r) => r.guid).sort(), targetGuids(), 'one row per target guid');
});

test('GAP22: no tarball, zip or other binary sits in the eval folder', () => {
  assert.ok(existsSync(rh3), 'RH3 exists');
  const bad = files(rh3).filter((f) => /\.(tgz|tar|gz|zip|7z|bin)$/i.test(f));
  assert.deepEqual(bad, []);
});
