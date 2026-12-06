/*---
id: TC16
guid: cfb76dd1-aac9-44e5-9f3b-cc38b3d10b88
verifies: [76e071d5-d5a9-4885-a4c8-8e0bbf86965c]
---*/
// Change Case of CHG7: it dies with the Change. It runs the verification's public command on its own fixtures and reads exit code and output only.
// The command: node hotfix-verify.mjs <defect-folder> <reports-dir>. The Defect's Cases are found as DETECTS defines them: `verifies: [<Defect guid>]` in the Case files of the folder; the known-red list (empty on the head) is not read. reports-dir holds <guid>.json, a kaal-tests/observer@1 report per Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cmd = new URL('../../../ci/hotfix-verify.mjs', import.meta.url);
const rep = (guid: string, state: string, exec = 'succeeded', complete = true) => JSON.stringify({ schema: 'kaal-tests/observer@1', cases: { [guid]: state }, execution: { [guid]: exec }, complete });

function run(cases: string[], reports: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-hotfix-'));
  try {
    writeFileSync(join(dir, 'known-red.json'), JSON.stringify({ defect: 'BUG0', cases: [] }));
    writeFileSync(join(dir, 'BUG0-x.md'), '---\nid: BUG0\nguid: defect-guid\n---\n');
    for (const c of cases) writeFileSync(join(dir, `BUG0-${c}.case.test.ts`), `/*---\nid: TC0\nguid: ${c}\nverifies: [defect-guid]\n---*/\n`);
    for (const [g, body] of Object.entries(reports)) writeFileSync(join(dir, `${g}.json`), body);
    return spawnSync(process.execPath, [cmd.pathname, dir, dir], { encoding: 'utf8' });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('GAP4: the isolated verification passes on the Defect\'s Cases alone and never on a RED or missing one', () => {
  assert.equal(run(['a'], { a: rep('a', 'GREEN') }).status, 0, 'the Defect Case GREEN passes');
  assert.equal(run(['a'], { a: rep('a', 'GREEN'), zzz: rep('zzz', 'RED') }).status, 0, 'an unrelated RED Case elsewhere does not matter');
  assert.notEqual(run(['a'], { a: rep('a', 'RED') }).status, 0, 'the Defect Case still RED fails');
  assert.notEqual(run(['a'], {}).status, 0, 'no report is UNKNOWN, never a pass');
  assert.notEqual(run(['a'], { a: rep('a', 'GREEN', 'failed') }).status, 0, 'a failed execution is not a pass');
  assert.notEqual(run(['a'], { a: rep('a', 'GREEN', 'succeeded', false) }).status, 0, 'an incomplete report is not a pass');
  assert.notEqual(run([], {}).status, 0, 'a Defect with no Case has nothing to verify');
});
