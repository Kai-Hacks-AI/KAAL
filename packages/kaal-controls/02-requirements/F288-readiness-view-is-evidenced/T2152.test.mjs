// Case controls/T2152 tests: controls/F288
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const repo = join(pkg, '..', '..');
const file = join(pkg, '03-architecture/A240-npmjs-readiness/readiness.md');
export const id = 'controls/T2152';
export const tests = ['controls/F288'];
const STRATEGIES = ['Controls', 'Ratchet', 'Drift', 'Routing', 'Assignment', 'Approve', 'Inspect', 'Dispatch'];
const MILESTONES = ['Defined', 'Library', 'Self-adopted', 'Proven'];
const STATUSES = ['Complete', 'Partial', 'Planned', 'Pending', 'Not started', 'Not required', 'Unverified'];
const BASS = ['AGENTS.md', 'Skill', 'Scripts'];
const tables = (text) => text.split(/\n\s*\n/).map((b) => rows(b).filter((r) => !/^-+$/.test(r[0].replace(/\s|:/g, '')))).filter((t) => t.length);
const rows = (text) => text.split('\n').filter((l) => /^\|/.test(l)).map((l) => l.replace(/^\||\|\s*$/g, '').split('|').map((c) => c.trim()));
export const title = 'the head of the view says it shows BASS, is verified against the repository, kept by the Change that moves a strategy with no separate report, that a library is not required for every strategy, that atomicity is a principle, what Proven means, and that it authorises no publication';
export async function run() {
  assert.ok(existsSync(file), 'readiness.md is absent');
  const text = readFileSync(file, 'utf8');
  const head = text.split(/^\|/m)[0];
  for (const [what, re] of [
    ['that it is verified against the repository and not reports', /verified against the repository[^.]*not (against )?reports/i],
    ['that the Change that moves a strategy updates its row in the same pull request', /Change that moves a strategy[^.]*row[^.]*same pull request/i],
    ['that there is no separate report or script', /no separate report or script/i],
    ['that a library is not required for every strategy', /library is not required for every strategy/i],
    ['that Human or Agent execution can be legitimate adoption', /Human or Agent execution can be legitimate adoption/i],
    ['that libraries are likely and scripts certainly needed', /libraries are likely and scripts certainly needed/i],
    ['that atomicity is a design principle and not a one-fact rule', /atomicity is a design principle[^.]*not a one-fact rule/i],
    ['what Proven means', /Proven means the independent trial[^.]*frozen release candidate/i],
    ['that the view shows the BASS layers AGENTS.md, Skill, library and scripts', /BASS[^.]*AGENTS\.md[^.]*Skill[^.]*library[^.]*scripts/i],
    ['that it authorises no publication', /authorises no publication/i],
  ]) assert.match(head, re, `the head of the view does not state ${what}`);
}
