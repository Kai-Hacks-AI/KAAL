/*---
id: TC3
guid: a4cb7544-95e2-45b4-88d1-7fa647818031
verifies: [c82bd011-cc46-4099-a433-851e98c90ed2]
---*/
// Change Case of CHG2: it dies with the Change. It runs the public lister command on its own fixture and reads its output only.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const lister = new URL('../../../../release-management/05-src/phase/list-carried-cases.mjs', import.meta.url);
const REQ = '11111111-1111-4111-8111-111111111111';
const GAP = '22222222-2222-4222-8222-222222222222';
const put = (root: string, rel: string, text: string) => { mkdirSync(join(root, rel, '..'), { recursive: true }); writeFileSync(join(root, rel), text); };
const caseText = (id: string, verifies: string) => `/*---\nid: ${id}\nguid: ${id}-guid\nverifies: [${verifies}]\n---*/\nimport { test } from 'node:test';\ntest('x', () => {});\n`;

test('GAP1: the Cases of a carried new-layout Change are listed, and nothing that is not a Case', () => {
  const main = mkdtempSync(join(tmpdir(), 'kaal-main-'));
  const pr = mkdtempSync(join(tmpdir(), 'kaal-pr-'));
  try {
    const cap = 'packages/kaal-sample';
    // main: the capability with a requirement and its enduring Case, and a Change that is already on main
    for (const root of [main, pr]) {
      put(root, `${cap}/11-requirements/req1.md`, `---\nid: REQ1\nguid: ${REQ}\n---\n# REQ1\n`);
      put(root, `${cap}/11-requirements/TC1.test.ts`, caseText('TC1', REQ));
      put(root, `${cap}/02-changes/CHG1/plan.md`, '---\nid: CHG1\nguid: 33333333-3333-4333-8333-333333333333\n---\n');
      put(root, `${cap}/02-changes/CHG1/gaps/GAP1.case.test.ts`, caseText('TC9', GAP));
    }
    // the collector adds CHG2: a gap that targets REQ1, its change Case, and a test file that is not a Case
    put(pr, `${cap}/02-changes/CHG2/plan.md`, '---\nid: CHG2\nguid: 44444444-4444-4444-8444-444444444444\n---\n');
    put(pr, `${cap}/02-changes/CHG2/gaps/GAP2.md`, `---\nid: GAP2\nguid: ${GAP}\ntargets: [${REQ}]\n---\n# GAP2\n`);
    put(pr, `${cap}/02-changes/CHG2/gaps/GAP2.case.test.ts`, caseText('TC2', GAP));
    put(pr, `${cap}/02-changes/CHG2/gaps/helper.test.ts`, `import { test } from 'node:test';\ntest('x', () => {});\n`);

    const out = spawnSync(process.execPath, [lister.pathname, '--main', main, '--pr', pr], { encoding: 'utf8' });
    assert.equal(out.status, 0, out.stderr);
    const listed = out.stdout.split('\n').filter(Boolean).map((p) => p.replace(/\\/g, '/'));
    assert.deepEqual(listed, [
      `${cap}/02-changes/CHG2/gaps/GAP2.case.test.ts`,
      `${cap}/11-requirements/TC1.test.ts`,
    ]);
  } finally { rmSync(main, { recursive: true, force: true }); rmSync(pr, { recursive: true, force: true }); }
});
