/*---
id: TC617
guid: f8d78ec9-ee83-4963-aaae-604e11906cc5
verifies: [68a1acdf-58c4-4904-b309-0b6a886baa90]
---*/
// Change Case of CHG38: it dies with the Change. The layout is judged on the real home and on temporary trees.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const dirs = (p: string) => (existsSync(p) ? readdirSync(p).filter((n) => statSync(join(p, n)).isDirectory()) : []);

// The layout of a package's rehearsals (SHARES REQ9, REQ11), applied to a home: RH<n>/run-spec.json and RH<n>/runs/<YYMMDD-NN>/run.json.
const judge = (home: string): string[] => {
  const found: string[] = [];
  const root = join(home, 'rehearsals');
  for (const rh of dirs(root)) {
    if (!/^RH[0-9]+$/.test(rh)) { found.push(`${rh}: not named RH<n>`); continue; }
    if (!existsSync(join(root, rh, 'run-spec.json'))) found.push(`${rh}: no run-spec.json`);
    for (const run of dirs(join(root, rh, 'runs'))) {
      if (!/^[0-9]{6}-[0-9]{2}$/.test(run)) found.push(`${rh}/runs/${run}: not named <YYMMDD-NN>`);
      else if (!existsSync(join(root, rh, 'runs', run, 'run.json'))) found.push(`${rh}/runs/${run}: no run.json`);
    }
  }
  return found;
};
const tree = (files: string[]) => {
  const home = mkdtempSync(join(tmpdir(), 'chg38-'));
  for (const f of files) { mkdirSync(join(home, f, '..'), { recursive: true }); writeFileSync(join(home, f), '{}'); }
  return home;
};

test('GAP1: the home and its README exist outside .kaal', () => {
  assert.ok(existsSync(join(repo, 'engineering/20-learnings/README.md')), 'engineering/20-learnings/README.md exists');
});

test('GAP1: the real home is well formed', () => {
  assert.deepEqual(judge(join(repo, 'engineering/20-learnings')), []);
});

test('GAP1: a well-formed rehearsal passes', () => {
  assert.deepEqual(judge(tree(['rehearsals/RH1/RH1.md', 'rehearsals/RH1/run-spec.json', 'rehearsals/RH1/runs/261210-01/run.json'])), []);
});

test('GAP1: a rehearsal without run-spec.json, a run named otherwise and a run without run.json are refused', () => {
  assert.match(judge(tree(['rehearsals/RH1/RH1.md'])).join(), /no run-spec\.json/);
  assert.match(judge(tree(['rehearsals/RH1/run-spec.json', 'rehearsals/RH1/runs/today/run.json'])).join(), /not named <YYMMDD-NN>/);
  assert.match(judge(tree(['rehearsals/RH1/run-spec.json', 'rehearsals/RH1/runs/261210-01/notes.md'])).join(), /no run\.json/);
});
