// Case engineering/T2306 tests: engineering/F280
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const CATALOG = join(repo, 'engineering/lanes/catalog.mjs');
export const id = 'engineering/T2306';
export const tests = ['engineering/F280'];
export const title = 'the catalog lists every Case file of every capability, including packages that no workspace runs, marks the parked ones and names a Case file that cannot be read';
export async function run() {
  assert.ok(existsSync(CATALOG), 'engineering/lanes/catalog.mjs does not exist');
  const { discoverCases } = await import(CATALOG);
  const root = mkdtempSync(join(tmpdir(), 'catalog-'));
  const put = (p, t) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), t); };
  try {
    put('packages/kaal-a/00-changes/C1-x/T1.test.mjs', "export const id = 'a/T1';\n");
    put('packages/kaal-engineering/00-changes/C2-y/T2.test.mjs', "export const id = 'engineering/T2';\n");
    put('engineering/placement/02-requirements/F1-z/T3.red.mjs', "export const id = 'engineering/T3';\n");
    put('packages/kaal-a/00-changes/C1-x/T4.test.mjs', '\u0000not a module');
    const c = await discoverCases(root);
    const byId = new Map(c.cases.map((k) => [k.id, k]));
    assert.ok(byId.has('a/T1') && byId.has('engineering/T2'), 'a package that no workspace runs is catalogued');
    assert.equal(byId.get('engineering/T3')?.parked, true, 'a parked Case is catalogued and marked');
    assert.equal(byId.get('a/T1').parked, false);
    assert.ok(c.unreadable.some((u) => u.includes('T4.test.mjs')), 'a Case file that cannot be read is named');
  } finally { rmSync(root, { recursive: true, force: true }); }
}
