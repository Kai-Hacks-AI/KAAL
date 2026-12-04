/*---
id: TST6
guid: 3689cc52-84eb-4079-9327-33d833e470f5
verifies: [d33073b7-af40-4ea3-9beb-fca907815d20]
---*/
// Pass criterion: The trace lists, as facts and with no verdict, Cases whose id is not TST<n> and ids used twice.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { bin } from './support.ts';

// The trace command is a placeholder shape: kaal-tests trace [--run] <dir>.
function trace(files: Record<string, string>): any {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-id-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'trace', dir], { encoding: 'utf8', env });
  try { return JSON.parse(r.stdout); } catch { return undefined; }
}
const T = '11111111-1111-4111-8111-111111111111';
const g = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`;
const caseFile = (id: string, guid: string) =>
  `/*---\nid: ${id}\nguid: ${guid}\nverifies: [${T}]\n---*/\nimport {test} from 'node:test';\ntest('x',()=>{});\n`;

test('Case ids are TST<n>, and the trace reports the ones that are not', () => {
  const ok = ['TST1', 'TST2', 'TST12'];
  const bad = ['T-REQ2', 'TST', 'TST0', 'TST01', 'tst3'];
  const files: Record<string, string> = {};
  [...ok, ...bad, 'TST2'].forEach((id, i) => { files[`c${i}.test.mjs`] = caseFile(id, g(i + 1)); });
  const out = trace(files);
  assert.ok(out, 'a trace is printed');
  assert.deepEqual(out.idProblems.malformed.map((p: any) => p.id).sort(), [...bad].sort());
  assert.deepEqual(out.idProblems.duplicate, ['TST2']);
  assert.equal('met' in out || 'verdict' in out, false);
});
