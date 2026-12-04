/*---
id: T-REQ8
guid: 26e20830-c55d-40d6-813a-903926a443a5
verifies: [afee5784-3f09-486d-a6b9-3c2b416755a9]
---*/
// Pass criterion: A target with no Case and a guid that points to no target are each reported as facts, with no verdict.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { bin } from './support.ts';

// The trace command is a placeholder shape: kaal-tests trace [--run] <dir>.
function trace(files: Record<string, string>, ...flags: string[]): any {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-trace-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'trace', ...flags, dir], { encoding: 'utf8', env });
  try { return { out: JSON.parse(r.stdout), dir }; } catch { return { out: undefined, dir }; }
}
const target = (guid: string) => `---\nid: REQ9\nguid: ${guid}\n---\nA target.\n`;
const caseFile = (id: string, guid: string, verifies: string, body: string) =>
  `/*---\nid: ${id}\nguid: ${guid}\nverifies: [${verifies}]\n---*/\nimport {test} from 'node:test';\nimport a from 'node:assert/strict';\n${body}\n`;
const T = '11111111-1111-4111-8111-111111111111';

test('the untested and the dangling are reported as facts', () => {
  const lonely = '44444444-4444-4444-8444-444444444444';
  const nowhere = '55555555-5555-4555-8555-555555555555';
  const { out } = trace({
    'req.md': target(lonely),
    'a.test.mjs': caseFile('CA', '22222222-2222-4222-8222-222222222222', nowhere, "test('a',()=>{});"),
  });
  assert.ok(out, 'a trace is printed');
  assert.deepEqual(out.unverified, [lonely]);
  assert.deepEqual(out.dangling.map((d: any) => [d.case, d.guid]), [['CA', nowhere]]);
  assert.equal('met' in out || 'verdict' in out, false);
});
