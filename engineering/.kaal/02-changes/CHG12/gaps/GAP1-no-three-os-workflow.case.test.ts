/*---
id: TC29
guid: 18c984d4-28d2-4b67-866c-d384c77d45cc
verifies: [e72c721f-76db-496f-abc4-3d5b43ff644f]
---*/
// Change Case of CHG12: it dies with the Change. It reads the workflow source only.
// engineering/CHG74: restated for the shape the workflow has since CHG25-27 (fixed row names, the installed self test); the intent is unchanged: HOSTS is verified on Linux, Windows and macOS by an independent workflow.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// engineering/CHG74: KAAL_WORKFLOW_UNDER_TEST names a mutated copy of the workflow, so that each assertion can be shown to go RED (the DO does this for every revised test).
const src = () => readFileSync(process.env.KAAL_WORKFLOW_UNDER_TEST || new URL('../../../../13-source/github/workflows/kaal-hosts.yml', import.meta.url), 'utf8');


// The workflow with its comment lines removed, and one job of it by its fixed name (item 1: a row has a fixed name).
const code = (t: string) => t.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');
const jobBlock = (c: string, name: string): string => {
  const jobs = c.slice(c.indexOf('\njobs:')).split(/\n(?=  [A-Za-z0-9_-]+:\n)/);
  const j = jobs.find((b) => new RegExp('^    name: ' + name.replace(/[()]/g, '\\$&') + '$', 'm').test(b));
  assert.ok(j, 'the row ' + name + ' exists by its fixed name');
  return j as string;
};

test('GAP1: an independent KAAL hosts workflow verifies the OS interface on Linux, Windows and macOS', () => {
  const y = src(); const c = code(y);
  assert.match(y, /^name:\s*KAAL hosts\s*$/m);
  assert.doesNotMatch(c, /name:.*\$\{\{\s*matrix\./, 'no row has a matrix name (a fixed name per system)');
  for (const [os, runner] of [['Linux', 'ubuntu-latest'], ['Windows', 'windows-latest'], ['macOS', 'macos-latest']]) {
    const job = jobBlock(c, 'verify OS (' + os + ')');
    assert.match(job, new RegExp('runs-on: ' + runner + '$', 'm'), os + ' runs on ' + runner);
    assert.match(job, /kaal-hosts verify self --abstraction os/, os + ' runs the installed self test of the OS abstraction');
  }
  assert.doesNotMatch(c, /workflow_call|workflow_run/, 'independent: called by no workflow and waiting for none');
  assert.match(y, /contents:\s*read/);
});
