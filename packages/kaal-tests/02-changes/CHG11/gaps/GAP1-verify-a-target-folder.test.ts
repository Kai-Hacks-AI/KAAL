/*---
id: TC66
guid: db1689d1-dd5b-4be4-9bd6-4531b0951c3f
verifies: [4721ef9f-e93b-4be0-addc-2d10226be1dc]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG11. It tests the delta itself and neither runs nor reads another Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const bin = () => join(pkg, Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0]);

test('GAP1: at least two Cases of a folder are running at the same moment', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-gap1t-'));
  const scope = join(dir, 'scope');
  const stamps = join(dir, 'stamps');
  mkdirSync(scope);
  mkdirSync(stamps);
  // Each Case records when it started and ended; no threshold on absolute time, so a slow runner cannot fail it.
  for (let n = 1; n <= 4; n++) {
    writeFileSync(join(scope, `slow${n}.test.mjs`), `/*---\nid: TC${n}\nguid: ffffffff-0000-4000-8000-00000000030${n}\nverifies: [aaaaaaaa-0000-4000-8000-0000000000c2]\n---*/\nimport {test} from 'node:test';import {writeFileSync} from 'node:fs';\ntest('slow',async()=>{writeFileSync(${JSON.stringify(join(stamps, `${n}.start`))}, String(Date.now()));await new Promise((r)=>setTimeout(r,1500));writeFileSync(${JSON.stringify(join(stamps, `${n}.end`))}, String(Date.now()));});\n`);
  }
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'verify', scope], { encoding: 'utf8', env });
  assert.equal(Object.keys(JSON.parse(r.stdout).cases).length, 4);
  const span = (n: number) => ({ start: Number(readFileSync(join(stamps, `${n}.start`), 'utf8')), end: Number(readFileSync(join(stamps, `${n}.end`), 'utf8')) });
  const spans = [1, 2, 3, 4].map(span);
  const overlap = spans.some((a, i) => spans.some((b, j) => i !== j && a.start < b.end && b.start < a.end));
  assert.ok(overlap, 'two Cases were running at once');
});
