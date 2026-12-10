/*---
id: TC609
guid: 6f1d2a74-3c58-4d0e-9b1a-7e42c0a5d913
verifies: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---*/
// Defect Case (STD1 item 8: a planned row is never a gate and an established empty scope is not an error): a package that holds no
// folder of the scope at all (no 02-releases, no 02-changes or 03-changes) is an empty scope. The script reports it; it never aborts.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const script = new URL('planned-check.sh', import.meta.url).pathname;
const bare = (scripts: Record<string, string>) => {
  const root = mkdtempSync(join(tmpdir(), 'tc609-'));
  mkdirSync(join(root, 'packages/kaal-x'), { recursive: true });
  writeFileSync(join(root, 'packages/kaal-x/package.json'), JSON.stringify({ name: 'kaal-x', version: '0.0.0', scripts }));
  return root;
};
const run = (root: string, kind: string) => {
  const r = spawnSync('bash', [script, 'packages/kaal-x', kind], { cwd: root, encoding: 'utf8', env: { ...process.env, RUNNER_TEMP: root, GITHUB_STEP_SUMMARY: join(root, 'sum'), GITHUB_OUTPUT: join(root, 'out') } });
  let result: any; try { result = JSON.parse(readFileSync(join(root, 'out'), 'utf8').split('\n').find((l) => l.startsWith('result='))!.slice(7)); } catch { /* none */ }
  return { status: r.status, result, out: r.stderr + r.stdout };
};

for (const kind of ['releases', 'changes']) {
  test(`defect: a package with no folder of the ${kind} scope reports an empty scope (PASS), and the script exits 0`, () => {
    const r = run(bare({ ['test:' + kind]: 'node -e 0' }), kind);
    assert.equal(r.status, 0, r.out);
    assert.equal(r.result?.outcome, 'PASS', r.out);
    assert.match(JSON.stringify(r.result), /no Case file/);
  });

  test(`defect: a package with no folder of the ${kind} scope and no test:${kind} is UNKNOWN, never an abort`, () => {
    const r = run(bare({}), kind);
    assert.equal(r.status, 0, r.out);
    assert.equal(r.result?.outcome, 'UNKNOWN', r.out);
  });
}
