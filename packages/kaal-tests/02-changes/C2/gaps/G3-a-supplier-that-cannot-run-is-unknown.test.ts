/*---
id: TC46
guid: 582d1f48-644d-46f2-b7cc-f482490b8793
verifies: [e6237cf9-0c34-4bf4-9930-529df3d16622]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C2.
// It classifies three fixture suppliers with the block helper: passing, failing and not installed.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const support = join(import.meta.dirname, '..', '..', 'C1', 'blocks', 'support.ts');
const guid = '12121212-1212-4212-8212-121212121212';

function supplier(body: string, manifest: object): string {
  const root = mkdtempSync(join(tmpdir(), 'kaal-tests-g3-'));
  const dir = join(root, 'packages', 'kaal-fixture');
  mkdirSync(join(dir, '11-requirements', 'test-cases'), { recursive: true });
  writeFileSync(join(dir, 'package.json'), JSON.stringify(manifest));
  writeFileSync(join(dir, '11-requirements', 'test-cases', 'T1.test.mjs'), `/*---\nid: T1\nguid: ${guid}\nverifies: []\n---*/\nimport {test} from 'node:test';import a from 'node:assert/strict';\n${body}\n`);
  return root;
}

test('G3: GREEN, RED, and UNKNOWN when the supplier is not installed', async () => {
  const mod = await import(support);
  assert.equal(typeof mod.supplierCaseOutcome, 'function', 'the helper classifies a supplier Case');
  const pass = "test('ok',()=>{});";
  const fail = "test('bad',()=>{a.equal(1,2);});";
  assert.equal(mod.supplierCaseOutcome('kaal-fixture', guid, supplier(pass, {})), 'GREEN');
  assert.equal(mod.supplierCaseOutcome('kaal-fixture', guid, supplier(fail, {})), 'RED');
  assert.equal(mod.supplierCaseOutcome('kaal-fixture', guid, supplier(pass, { dependencies: { typescript: '5.9.3' } })), 'UNKNOWN');
});
