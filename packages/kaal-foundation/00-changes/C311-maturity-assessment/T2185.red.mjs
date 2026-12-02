// Case foundation/T2185 tests: foundation/C311 records the frontmatter direction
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
export const id = 'foundation/T2185';
export const tests = ['foundation/C311'];
export const title = 'the frontmatter ownership decision is recorded with the Owner/CPO direction, no migration authorised';
export async function run() {
  const { decisions } = load();
  const d = (decisions ?? []).find((x) => x.topic === 'frontmatter-subset');
  assert.ok(d, 'no decision recorded for frontmatter-subset');
  assert.equal(d.owner, 'CPO');
  assert.equal(d.status, 'aligned');
  assert.equal(d.migrationAuthorised, false);
  assert.ok(d.constraints?.length >= 3, 'the Foundation dependency constraints are listed');
  assert.ok(d.options?.length >= 2, 'a decision lists at least two options');
}
