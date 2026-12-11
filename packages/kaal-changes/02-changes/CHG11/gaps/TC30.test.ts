/*---
id: TC30
guid: 62ba856f-96cb-4a79-b7af-3e653394e375
verifies: [1aeb90bb-66fc-4f79-a86e-724ca29c9ddf]
---*/
// Change Test Case of CHG11: it verifies the delta of GAP1 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the command lists a kind of its own, which it could not before.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const script = join(import.meta.dirname, '..', '..', '..', '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts');
function run(...args: string[]) {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  return { code: r.status, out: r.stdout };
}
const meta = (id: string, guid: string, extra = '') => `---\nid: ${id}\nguid: ${guid}\n${extra}---\n`;
function put(root: string, f: string, text: string) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }
function fixture(kinds: boolean) {
  const root = mkdtempSync(join(tmpdir(), 'tc30-'));
  const [c, gap, req] = [randomUUID(), randomUUID(), randomUUID()];
  put(root, '11-requirements/REQ1.md', meta('REQ1', req));
  put(root, '02-changes/CHG1/change.md', meta('CHG1', c, kinds ? 'kind: change\n' : ''));
  put(root, '02-changes/CHG1/gaps/GAP1-a.md', meta('GAP1', gap, (kinds ? 'kind: gap\n' : '') + `targets: [${req}]\n`));
  return { root, c, gap, req };
}

test('TC30: `list gap` lists the Gaps of the package, and an unknown kind is ERROR', () => {
  const f = fixture(true);
  const r = run('list', 'gap', '--package', f.root);
  assert.equal(r.code, 0);
  assert.deepEqual(JSON.parse(r.out).detail.gaps.map((x: { guid: string }) => x.guid), [f.gap]);
  assert.equal(run('list', 'plan', '--package', f.root).code, 3);
});
