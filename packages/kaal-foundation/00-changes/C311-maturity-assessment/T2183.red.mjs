// Case foundation/T2183 tests: foundation/C311 verdicts follow the Placement Game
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
export const id = 'foundation/T2183';
export const tests = ['foundation/C311'];
export const title = 'every verdict is one of five, and a Foundation verdict is pure';
export async function run() {
  const { findings } = load();
  const ok = new Set(['foundation', 'hosting', 'capability', 'none', 'unknown']);
  for (const f of findings) {
    assert.ok(ok.has(f.verdict), `${f.id}: verdict ${f.verdict} is not one of ${[...ok]}`);
    if (f.verdict === 'foundation') {
      assert.equal(f.pure, true, `${f.id}: a Foundation verdict must state it is pure and deterministic`);
      assert.deepEqual(f.needs, [], `${f.id}: a Foundation verdict needs no OS, file, git or process access`);
    }
  }
}
