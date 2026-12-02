// Case foundation/T2182 tests: foundation/C311 findings cite evidence that exists on main
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const FINDINGS = join(repo, 'packages/kaal-foundation/00-changes/C311-maturity-assessment/findings.json');
const load = () => {
  assert.ok(existsSync(FINDINGS), 'findings.json is not delivered yet (held RED until the DO writes it)');
  return JSON.parse(readFileSync(FINDINGS, 'utf8'));
};
export const id = 'foundation/T2182';
export const tests = ['foundation/C311'];
export const title = 'every finding cites a path and a construct that is still there';
export async function run() {
  const { findings } = load();
  assert.ok(Array.isArray(findings) && findings.length > 0, 'no findings');
  for (const f of findings) {
    assert.ok(f.evidence?.length > 0, `${f.id}: no evidence`);
    for (const e of f.evidence) {
      const p = join(repo, e.path);
      assert.ok(existsSync(p), `${f.id}: ${e.path} is gone`);
      assert.ok(readFileSync(p, 'utf8').includes(e.contains), `${f.id}: ${e.path} no longer contains ${e.contains}`);
    }
  }
}
