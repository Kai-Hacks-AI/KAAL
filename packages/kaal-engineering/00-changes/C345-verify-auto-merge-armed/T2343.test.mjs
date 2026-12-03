// Case engineering/T2343 tests: engineering/F282
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const CONTROL = join(repo, 'engineering/14-operations/controls/auto-merge-armed.mjs');
export const id = 'engineering/T2343';
export const tests = ['engineering/F282'];
export const title = 'Verify Auto-Merge Armed is PASS for an armed pull request, REPORT for an unarmed open one into a target, not applicable for a draft or another base, UNKNOWN for an unreadable fact, and it never arms';
export async function run() {
  assert.ok(existsSync(CONTROL), 'engineering/14-operations/controls/auto-merge-armed.mjs does not exist');
  const { judgeArmed } = await import(CONTROL);
  const targets = ['main', 'kaal/**'];
  const pr = (o = {}) => ({ state: 'open', draft: false, base: 'kaal/engineering/x', autoMerge: { method: 'squash' }, ...o });
  assert.equal(judgeArmed({ targets, pr: pr() }).verdict, 'PASS');
  assert.equal(judgeArmed({ targets, pr: pr({ autoMerge: null }) }).verdict, 'REPORT');
  assert.equal(judgeArmed({ targets, pr: pr({ autoMerge: null, base: 'main' }) }).verdict, 'REPORT');
  assert.equal(judgeArmed({ targets, pr: pr({ autoMerge: null, draft: true }) }).verdict, 'NOT-APPLICABLE');
  assert.equal(judgeArmed({ targets, pr: pr({ autoMerge: null, base: 'feature/z' }) }).verdict, 'NOT-APPLICABLE');
  assert.equal(judgeArmed({ targets, pr: pr({ autoMerge: undefined }) }).verdict, 'UNKNOWN', 'an unreadable fact is never a pass');
  assert.equal(judgeArmed({ targets, pr: undefined }).verdict, 'UNKNOWN');
  assert.doesNotMatch(readFileSync(CONTROL, 'utf8'), /enable[_A-Za-z]*auto[_-]?merge|enablePullRequestAutoMerge|\/auto-merge['"`]?\s*,\s*\{[^}]*PUT/i, 'the Control arms nothing');
}
