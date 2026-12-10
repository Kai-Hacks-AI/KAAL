/*---
id: TC617
guid: f8d78ec9-ee83-4963-aaae-604e11906cc5
verifies: [68a1acdf-58c4-4904-b309-0b6a886baa90]
---*/
// Change Test Case of CHG38: it dies with the Change. The folder layout is validated on the real home and on temporary trees.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const dirs = (p: string) => (existsSync(p) ? readdirSync(p).filter((n) => statSync(join(p, n)).isDirectory()) : []);

// What the declared layout fixes (SHARES REQ9 and REQ11, HOSTS RH1): RH<n>/RH<n>.md, runs/<YYMMDD-NN>/. the content of evals.json is GUIDES'
// to validate, and run-spec.json and what a run records are not validated here: this Test Case checks the layout only.
const validate = (home: string): string[] => {
  const found: string[] = [];
  const root = join(home, 'rehearsals');
  for (const rh of dirs(root)) {
    if (!/^RH[0-9]+$/.test(rh)) { found.push(`${rh}: not named RH<n>`); continue; }
    if (!existsSync(join(root, rh, `${rh}.md`))) found.push(`${rh}: no ${rh}.md`);
    for (const run of dirs(join(root, rh, 'runs'))) if (!/^[0-9]{6}-[0-9]{2}$/.test(run)) found.push(`${rh}/runs/${run}: not named <YYMMDD-NN>`);
  }
  return found;
};
const tree = (files: string[], content: Record<string, string> = {}) => {
  const home = mkdtempSync(join(tmpdir(), 'chg38-'));
  for (const f of files) { mkdirSync(join(home, f, '..'), { recursive: true }); writeFileSync(join(home, f), content[f] ?? '{}'); }
  return home;
};

test('GAP1: the home and its README exist outside .kaal', () => {
  assert.ok(existsSync(join(repo, 'engineering/20-learnings/README.md')), 'engineering/20-learnings/README.md exists');
});

test('GAP1: the real home is well formed', () => {
  assert.deepEqual(validate(join(repo, 'engineering/20-learnings')), []);
});

test('GAP1: a rehearsal with its marker passes, with or without the rest', () => {
  const good = JSON.stringify({ evals: [{ prompt: 'do the thing' }] });
  assert.deepEqual(validate(tree(['rehearsals/RH1/RH1.md'])), []);
  assert.deepEqual(validate(tree(['rehearsals/RH1/RH1.md', 'rehearsals/RH1/evals.json', 'rehearsals/RH1/run-spec.json', 'rehearsals/RH1/runs/261210-01/run.json'], { 'rehearsals/RH1/evals.json': good })), []);
});

test('GAP1: a rehearsal without its marker, and a run folder named otherwise are refused', () => {
  assert.match(validate(tree(['rehearsals/RH1/run-spec.json'])).join(), /no RH1\.md/);
  assert.match(validate(tree(['rehearsals/RH1/RH1.md', 'rehearsals/RH1/runs/today/run.json'])).join(), /not named <YYMMDD-NN>/);
});
