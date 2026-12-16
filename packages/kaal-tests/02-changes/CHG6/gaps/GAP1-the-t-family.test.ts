/*---
id: TC54
guid: 4ade029c-fce1-43b5-af7f-de8c40617c24
verifies: [a849268b-178d-4aab-8ad6-661d7d393948]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG6. It tests the delta itself (a scan of a
// fixture package) and neither runs nor reads another Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const bin = () => join(pkg, '13-source', Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0].replace(/\.js$/, '.ts'));

test('GAP1: a Case whose id is not TC<n> is reported case-id-invalid, a TC<n> id is not', () => {
  const root = mkdtempSync(join(tmpdir(), 'kaal-tests-gap1-'));
  const REQ = 'aaaaaaaa-0000-4000-8000-0000000000b1';
  const put = (path: string, text: string) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); };
  const body = "import {test} from 'node:test';test('x',()=>{});\n";
  const front = (id: string, n: number) => `/*---\nid: ${id}\nguid: dddddddd-0000-4000-8000-${String(n).padStart(12, '0')}\nverifies: [${REQ}]\n---*/\n${body}`;
  put('11-requirements/REQ1.md', `---\nid: REQ1\nguid: ${REQ}\n---\n`);
  put('11-requirements/ok.test.mjs', front('TC7', 1));
  put('11-requirements/odd.test.mjs', front('P4', 2));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'check-test-cases', root], { encoding: 'utf8', env });
  let out: any;
  try { out = JSON.parse(r.stdout); } catch { out = undefined; }
  assert.ok(out, 'a scan is printed');
  const flagged = out.violations.filter((v: any) => v.rule === 'case-id-invalid').map((v: any) => v.file.split(/[\\/]/).pop());
  assert.deepEqual(flagged, ['odd.test.mjs']);
});
