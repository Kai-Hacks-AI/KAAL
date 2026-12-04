/*---
id: T-REQ7
guid: 7ae8b801-b96f-4fe2-b9d9-d7ea2d6975e8
verifies: [84f2a356-677d-4853-8394-e24bce8e41d8]
---*/
// Pass criterion: For one target with two Cases the trace lists both with their observed outcome, and states no verdict.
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

test('a target is traced to its Cases and their outcomes', () => {
  const { out } = trace({
    'req.md': target(T),
    'a.test.mjs': caseFile('CA', '22222222-2222-4222-8222-222222222222', T, "test('a',()=>{});"),
    'b.test.mjs': caseFile('CB', '33333333-3333-4333-8333-333333333333', T, "test('b',()=>{a.equal(1,2);});"),
  }, '--run');
  assert.ok(out, 'a trace is printed');
  const t = out.targets.find((x: any) => x.guid === T);
  assert.deepEqual(t.cases.map((c: any) => [c.id, c.actual]).sort(), [['CA', 'GREEN'], ['CB', 'RED']]);
  assert.equal('met' in t || 'verdict' in t, false);
});
