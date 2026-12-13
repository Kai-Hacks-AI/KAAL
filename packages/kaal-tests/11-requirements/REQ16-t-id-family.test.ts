/*---
id: TC53
guid: 0a1b7e55-6f4e-4d7e-9a43-3c2f6d1b9e07
verifies: [0358b3b8-6d69-48a3-a723-e28f0f4b3697]
---*/
// Pass criterion: a fixture package with Cases TC1, TC2 and TC12 gives no violation; Cases with ids T-REQ2, TC, TC0, TC01, tc3 and TST7 each give `case-id-invalid`, and nothing else is flagged.
// Target Case: it lives in the enduring solution, outlives the Change. Written first and RED: the scan has no such rule yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const bin = () => join(pkg, '13-source', Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0].replace(/\.js$/, '.ts'));

const REQ = 'aaaaaaaa-0000-4000-8000-000000000001';
const front = (id: string, n: number) => `/*---\nid: ${id}\nguid: cccccccc-0000-4000-8000-${String(n).padStart(12, '0')}\nverifies: [${REQ}]\n---*/\nimport {test} from 'node:test';test('x',()=>{});\n`;

test('a Case id that is not TC<n> is flagged case-id-invalid, and nothing else is', () => {
  const root = mkdtempSync(join(tmpdir(), 'kaal-tests-ids-'));
  const put = (path: string, text: string) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); };
  put('11-requirements/REQ1.md', `---\nid: REQ1\nguid: ${REQ}\n---\n`);
  const good = ['TC1', 'TC2', 'TC12'];
  const bad = ['T-REQ2', 'TC', 'TC0', 'TC01', 'tc3', 'TST7'];
  good.forEach((id, i) => put(`11-requirements/good-${id}.test.mjs`, front(id, i + 1)));
  bad.forEach((id, i) => put(`11-requirements/bad-${i}.test.mjs`, front(id, 100 + i)));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'check-test-cases', root], { encoding: 'utf8', env });
  let out: any;
  try { out = JSON.parse(r.stdout); } catch { out = undefined; }
  assert.ok(out, 'a scan is printed');
  const flagged = out.violations.filter((v: any) => v.rule === 'case-id-invalid').map((v: any) => v.file.split(/[\\/]/).pop()).sort();
  assert.deepEqual(flagged, bad.map((_, i) => `bad-${i}.test.mjs`).sort());
  assert.deepEqual(out.violations.filter((v: any) => v.rule !== 'case-id-invalid'), [], 'nothing else is flagged');
});
