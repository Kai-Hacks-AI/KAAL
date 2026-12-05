/*---
id: TC46
guid: 582d1f48-644d-46f2-b7cc-f482490b8793
verifies: [e6237cf9-0c34-4bf4-9930-529df3d16622]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C2.
// It runs the real block Case (C1's B1) against fixture supplier trees, so the observable outcome of the consuming
// Case is checked end to end: GREEN when the supplier Case passes, RED when it fails an assertion, and UNKNOWN (skipped,
// never a pass) when the supplier's dependencies are declared but not installed. The Case reads the supplier tree
// from KAAL_TESTS_SUPPLIER_ROOT, the folder that holds `packages/`; unset, it is the repository.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const block = join(import.meta.dirname, '..', '..', 'C1', 'blocks', 'B1-build-to-dist.test.ts');
// The guid the block looks up: the PACKAGES Case for a declared TypeScript build.
const guid = '6613a3c0-5e43-45cd-bcc3-b84180b6dac5';

function supplierTree(body: string, manifest: object, installed?: string[]): string {
  const root = mkdtempSync(join(tmpdir(), 'kaal-tests-g3-'));
  const dir = join(root, 'packages', 'kaal-packages', '11-requirements', 'test-cases');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(root, 'packages', 'kaal-packages', 'package.json'), JSON.stringify(manifest));
  writeFileSync(join(dir, 'T8.test.mjs'), `/*---\nid: T8\nguid: ${guid}\nverifies: []\n---*/\nimport {test} from 'node:test';import a from 'node:assert/strict';\n${body}\n`);
  if (installed) mkdirSync(join(root, 'packages', 'kaal-packages', 'node_modules'), { recursive: true });
  for (const name of installed ?? []) {
    // A name ending in '+' is installed (its folder holds a package.json); without it the folder is empty.
    const folder = join(root, 'packages', 'kaal-packages', 'node_modules', name.replace(/\+$/, ''));
    mkdirSync(folder, { recursive: true });
    if (name.endsWith('+')) writeFileSync(join(folder, 'package.json'), '{}');
  }
  return root;
}

function observe(root: string) {
  const env = { ...process.env, KAAL_TESTS_SUPPLIER_ROOT: root };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', block], { encoding: 'utf8', env });
  const count = (name: string) => Number(r.stdout.match(new RegExp(`^# ${name} (\\d+)`, 'm'))?.[1] ?? NaN);
  return { status: r.status, pass: count('pass'), fail: count('fail'), skipped: count('skipped') };
}

const pass = "test('ok',()=>{});";
const fail = "test('bad',()=>{a.equal(1,2);});";

test('G3: the block Case is GREEN, RED, or UNKNOWN (never a pass) when the supplier is not installed', () => {
  assert.deepEqual(observe(supplierTree(pass, {})), { status: 0, pass: 1, fail: 0, skipped: 0 }, 'a passing supplier Case is GREEN');
  const red = observe(supplierTree(fail, {}));
  assert.equal(red.fail, 1, 'an observed failed assertion stays RED');
  const unknown = observe(supplierTree(pass, { dependencies: { typescript: '5.9.3' } }));
  assert.deepEqual([unknown.pass, unknown.fail, unknown.skipped], [0, 0, 1], 'dependencies declared but not installed: UNKNOWN, skipped, not a pass and not RED');
  const deps = { dependencies: { typescript: '5.9.3' } };
  for (const installed of [[], ['unrelated+'], ['typescript']]) {
    const empty = observe(supplierTree(fail, deps, installed));
    assert.deepEqual([empty.pass, empty.fail, empty.skipped], [0, 0, 1], `an empty or unrelated node_modules (${installed.join() || 'none'}) does not make the dependency available: UNKNOWN, never RED`);
  }
  const ready = observe(supplierTree(fail, deps, ['typescript+']));
  assert.equal(ready.fail, 1, 'the declared dependency is installed, so a failed assertion in the runnable Case stays RED');
});
