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

test('GAP1: four independent Cases take about as long as the slowest, not the sum', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-gap1t-'));
  mkdirSync(join(dir, 'scope'));
  for (let n = 1; n <= 4; n++) {
    writeFileSync(join(dir, 'scope', `slow${n}.test.mjs`), `/*---\nid: TC${n}\nguid: ffffffff-0000-4000-8000-00000000030${n}\nverifies: [aaaaaaaa-0000-4000-8000-0000000000c2]\n---*/\nimport {test} from 'node:test';test('slow',async()=>{await new Promise((r)=>setTimeout(r,2500));});\n`);
  }
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const started = Date.now();
  const r = spawnSync(process.execPath, [bin(), 'verify', join(dir, 'scope')], { encoding: 'utf8', env });
  const took = Date.now() - started;
  assert.equal(Object.keys(JSON.parse(r.stdout).cases).length, 4);
  assert.ok(took < 8000, `four 2.5 s Cases ran in ${took} ms; serial needs more than 10 s`);
});
