/*---
id: T-REQ6
guid: 22cca384-c1e0-4c53-85a8-42e02dd348a6
verifies: [9103cc6a-4e29-43d8-88a1-f4248878928d]
---*/
// Pass criterion: The tracer returns a Case's id and the guids it verifies from its frontmatter, without executing the Case.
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

test('the tracer reads the frontmatter without running the Case', () => {
  const marker = join(tmpdir(), `kaal-tests-ran-${process.pid}`);
  const body = `import {writeFileSync} from 'node:fs';writeFileSync(${JSON.stringify(marker)},'ran');test('x',()=>{});`;
  const { out } = trace({ 'req.md': target(T), 'a.test.mjs': caseFile('C1', '22222222-2222-4222-8222-222222222222', T, body) });
  assert.ok(out, 'a trace is printed');
  assert.deepEqual(out.cases.map((c: any) => [c.id, c.verifies]), [['C1', [T]]]);
  assert.equal(existsSync(marker), false, 'the Case was not executed');
});
