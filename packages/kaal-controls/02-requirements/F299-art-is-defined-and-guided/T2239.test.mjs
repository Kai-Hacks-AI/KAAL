// Case controls/T2239 tests: controls/F299
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const art = join(skill, 'scripts/lib/art.mjs');
const guide = join(skill, 'references/art.md');
export const id = 'controls/T2239';
export const tests = ['controls/F299'];
export const title = "art.md defines ART as one strategy with three Controls, each with type, risk, evidence and verdict, names the four applications and keeps accepting a Control failure apart from accepting a defect";
export async function run() {
  assert.ok(existsSync(guide), 'references/art.md is absent');
  const ref = readFileSync(guide, 'utf8');
  const part = (name) => (ref.split(new RegExp(`^## ${name}\\s*$`, 'm'))[1] ?? '').split(/^## /m)[0];
  const ctl = part('The three Controls'), apps = part('Four applications');
  assert.notEqual(ctl, '', 'art.md has no section "The three Controls"');
  assert.notEqual(apps, '', 'art.md has no section "Four applications"');
  assert.match(ref, /Accept RED, Reduce RED, Terminate RED/, 'art.md does not spell ART');
  assert.match(ref, /one strategy/i, 'art.md does not say that ART is one strategy');
  assert.match(ref, /does not depend on why a Case is red, which kind of red it is, the repository or the delivery process/i, 'art.md does not say that ART is independent of the reason, the kind, the repository and the process');
  for (const [what, re] of [
    ['Accept as preventive on a change to the accepted list', /\*\*Accept\*\* \(preventive, on a change to the accepted list\)/],
    ['Reduce as preventive at the run', /\*\*Reduce\*\* \(preventive, at the run\)/],
    ['Terminate as preventive at the end of the scope', /\*\*Terminate\*\* \(preventive, at the end of the scope\)/],
    ['the judge of Accept', /`judgeAcceptStep`/],
    ['the failure of Accept', /`unauthorized-growth`/],
    ['that an absent authorization fact is UNKNOWN', /UNKNOWN when the fact is absent, never a pass/i],
    ['that an id already accepted is carried', /already holds is carried and is not asked again/i],
    ['the judge of Reduce', /`judgeRedRatchet`/],
    ['that Accept does not repeat Reduce', /does not judge the observed run/i],
    ['the judge of Terminate', /`judgeTerminated`/],
    ['the failure of Terminate', /`outstanding-red`/],
    ['that an empty scope is never a verified empty one', /empty scope is never a verified empty one/i],
    ['that the authorization is one fact for a list', /one answer for the whole list/i],
  ]) assert.match(ctl, re, `The three Controls does not state ${what}`);
  assert.equal((ctl.match(/Risk:/g) ?? []).length, 3, 'each of the three controls does not name its risk');
  assert.equal((ctl.match(/Evidence:/g) ?? []).length, 3, 'each of the three controls does not name its evidence');
  assert.equal((ctl.match(/Verdict:/g) ?? []).length, 3, 'each of the three controls does not name its verdict');
  for (const a of ['Planned RED', 'Accepted RED', 'Known RED', 'Regression RED']) assert.ok(apps.includes(`**${a}**`), `Four applications does not name ${a}`);
  assert.match(apps, /One strategy, four authorization contexts/i, 'it does not say one strategy with four authorization contexts');
  assert.match(apps, /remains FAIL|The Control remains FAIL/, 'it does not say that an accepted Control remains FAIL');
  assert.match(apps, /Accepting that a Control fails is not accepting a defect/i, 'it does not keep accepting a Control failure apart from accepting a defect');
  assert.match(apps, /neither reads the other/i, 'it does not say that neither list reads the other');
}
