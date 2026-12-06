/*---
id: TC18
guid: a0ba1e4b-7978-4ff2-915f-b528629ec0f8
verifies: [31a17e02-fcd4-49ba-8613-ef16f465f79c]
---*/
// Change Case of CHG7: it dies with the Change. It runs the public command on its own fixtures and reads exit code and output only.
// The command: node hotfix-verify.mjs <defect-folder> <reports-dir> --expect red. Same inputs as TC16 (Cases found by `verifies`, the empty known-red list is not read); with --expect red the Cases must be RED and executed (the fix-less state).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cmd = new URL('../../../ci/hotfix-verify.mjs', import.meta.url);
const rep = (guid: string, state: string, exec = 'succeeded', complete = true) => JSON.stringify({ schema: 'kaal-tests/observer@1', cases: { [guid]: state }, execution: { [guid]: exec }, complete });

function run(cases: string[], reports: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-hotfix-red-'));
  try {
    writeFileSync(join(dir, 'known-red.json'), JSON.stringify({ defect: 'BUG0', cases: [] }));
    writeFileSync(join(dir, 'BUG0-x.md'), '---\nid: BUG0\nguid: defect-guid\n---\n');
    for (const c of cases) writeFileSync(join(dir, `BUG0-${c}.case.test.ts`), `/*---\nid: TC0\nguid: ${c}\nverifies: [defect-guid]\n---*/\n`);
    for (const [g, body] of Object.entries(reports)) writeFileSync(join(dir, `${g}.json`), body);
    return spawnSync(process.execPath, [cmd.pathname, dir, dir, '--expect', 'red'], { encoding: 'utf8' });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('GAP5: the Defect Case must be RED without the fix; GREEN, missing, failed or incomplete is never a pass', () => {
  assert.equal(run(['a'], { a: rep('a', 'RED') }).status, 0, 'RED without the fix proves the defect');
  assert.notEqual(run(['a'], { a: rep('a', 'GREEN') }).status, 0, 'a Case that is GREEN without the fix proves nothing');
  assert.notEqual(run(['a'], {}).status, 0, 'no report is UNKNOWN');
  assert.notEqual(run(['a'], { a: rep('a', 'RED', 'failed') }).status, 0, 'a failed execution is not a RED');
  assert.notEqual(run(['a'], { a: rep('a', 'RED', 'succeeded', false) }).status, 0, 'an incomplete report is not a pass');
  assert.notEqual(run([], {}).status, 0, 'no Case, nothing to prove');
});
