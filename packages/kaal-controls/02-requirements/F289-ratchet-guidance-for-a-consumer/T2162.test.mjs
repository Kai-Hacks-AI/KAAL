// Case controls/T2162 tests: controls/F289
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2162';
export const tests = ['controls/F289'];
export const title = 'ratchet.md separates the three activities from the four Controls that guard them, and gives each Control its type, risk, evidence and verdict and the judge it uses';
export async function run() {
  assert.ok(existsSync(join(pkg, 'skills/kaal-controls/references/ratchet.md')), 'references/ratchet.md is absent');
  const ref = readFileSync(join(pkg, 'skills/kaal-controls/references/ratchet.md'), 'utf8');
  const part = (name) => (ref.split(new RegExp(`^## ${name}\\s*$`, 'm'))[1] ?? '').split(/^## /m)[0];
  const seq = part('The sequence');
  const ctl = part('The Controls that guard it');
  assert.notEqual(seq, '', 'ratchet.md has no section "The sequence"');
  assert.notEqual(ctl, '', 'ratchet.md has no section "The Controls that guard it"');
  assert.match(seq, /collect the findings[\s\S]*judge them[\s\S]*act on the verdict[\s\S]*activities, not controls/i, 'the sequence does not name the three activities in order as activities and not controls');
  assert.match(ref, /`modes\.md`/, 'ratchet.md does not point to modes.md');
  for (const [what, re] of [
    ['Complete findings as preventive', /\*\*Complete findings\*\* \(preventive\)/],
    ['Ratchet gate as preventive at the run', /\*\*Ratchet gate\*\* \(preventive, at the run\)/],
    ['Allowance step as preventive on a change to the baseline or its history', /\*\*Allowance step\*\* \(preventive, on a change to the baseline or its history\)/],
    ['Spent audit as detective', /\*\*Spent audit\*\* \(detective\)/],
    ['the risk of Complete findings', /Risk: a verdict on a partial scan/],
    ['that an incomplete scan is never an empty list', /incomplete scan is UNKNOWN, never an empty list of findings/i],
    ['the reasons of the gate', /`new-finding`, `baseline-grew` or `stale-allowance`/],
    ['that the reference is never the change under review', /never from the change under review/i],
    ['that the gate holds on FAIL or UNKNOWN', /hold the action on FAIL or UNKNOWN/i],
    ['that only the next baseline of a pass is stored', /`next` baseline of a pass only/i],
    ['the judge of the allowance step', /`judgeRatchetStep`/],
    ['that the audit never reads an unreadable baseline as zero', /UNKNOWN for a baseline that cannot be read and never zero/i],
    ['that the audit reports and blocks nothing', /reports and blocks nothing/i],
  ]) assert.match(ctl, re, `the Controls section does not state ${what}`);
  assert.equal((ctl.match(/Risk:/g) ?? []).length, 4, 'each of the four controls does not name its risk');
  assert.equal((ctl.match(/Evidence:/g) ?? []).length, 4, 'each of the four controls does not name its evidence');
  assert.equal((ctl.match(/Verdict:/g) ?? []).length, 4, 'each of the four controls does not name its verdict');
  assert.match(seq, /`judgeMode`[\s\S]*`mode: 'ratchet'`?|\{ mode: 'ratchet', findings, baseline, previous \}/, 'the sequence does not show how to call judgeMode');
  assert.match(seq, /`\{ verdict, reasons, next \}`|\{ verdict, reasons, next \}/, 'the sequence does not say what judgeMode answers');
  for (const j of ['judgeMode', 'judgeRedRatchet', 'judgeRatchetStep', 'judgeSpent', 'judgeRetirement']) assert.ok(ref.includes(`\`${j}\``), `ratchet.md does not name \`${j}\``);
}
