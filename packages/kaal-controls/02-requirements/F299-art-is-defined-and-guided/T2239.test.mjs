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
export const title = "art.md defines ART as one strategy with three Controls, each with type, risk, evidence and verdict, names no kind of red, says every kind has its own list, owner and authorization, keeps accepting a Control failure (it stays FAIL, flagged ACCEPTED) apart from a defect, and says every Case runs and a red stays red";
export async function run() {
  assert.ok(existsSync(guide), 'references/art.md is absent');
  const ref = readFileSync(guide, 'utf8');
  const part = (name) => (ref.split(new RegExp(`^## ${name}\\s*$`, 'm'))[1] ?? '').split(/^## /m)[0];
  const ctl = part('The three Controls'), apps = part('Kinds of red');
  assert.notEqual(ctl, '', 'art.md has no section "The three Controls"');
  assert.notEqual(apps, '', 'art.md has no section "Kinds of red"');
  assert.match(ref, /Accept RED, Reduce RED, Terminate RED/, 'art.md does not spell ART');
  assert.match(ref, /one strategy/i, 'art.md does not say that ART is one strategy');
  assert.match(ref, /not every red is chosen, and ART does not assume that it was/i, 'art.md assumes that every red is intended');
  assert.match(ref, /does not depend on why a Case is red, which kind of red it is, the repository or the delivery process/i, 'art.md does not say that ART is independent of the reason, the kind, the repository and the process');
  for (const [what, re] of [
    ['Accept as preventive on a change to the accepted list', /\*\*Accept\*\* \(preventive, on a change to the accepted list\)/],
    ['Reduce as preventive at the run', /\*\*Reduce\*\* \(preventive, at the run\)/],
    ['Terminate as preventive at the end of the scope', /\*\*Terminate\*\* \(preventive, at the end of the scope\)/],
    ['the judge of Accept', /`judgeAcceptStep`/],
    ['the failure of Accept', /`unauthorized-growth`/],
    ['that an absent authorization fact is UNKNOWN', /UNKNOWN when the fact is absent, never a pass/i],
    ['that an id already accepted is carried', /already holds is carried and is not asked again/i],
    ['that a carried id is carried only while its authorization is unchanged', /carried only while what it was authorized for is unchanged/i],
    ['that the consumer drops an id whose authorization context changed and the library checks no context', /leaves an id whose authorization context changed out of the last accepted list[\s\S]*knows no kind and checks no context/i],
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
  assert.doesNotMatch(ref, /\b(Planned|Accepted|Known|Regression) RED\b|\bregression-red\b|planned-red/i, 'art.md names a kind of red');
  assert.match(apps, /does not name any kind and does not know how many there are/i, 'it does not say that ART names no kind');
  assert.match(apps, /its own list, its own owner and its own authorization context/i, 'it does not say that every kind has its own list, owner and authorization');
  assert.match(apps, /needs an explicit integration by the consumer/i, 'it does not say that a kind that is not established needs an explicit integration');
  assert.match(apps, /leaves the Control FAIL, flagged ACCEPTED/i, 'it does not say that an accepted Control stays FAIL, flagged ACCEPTED');
  assert.match(apps, /never turns the result into a pass/i, 'it does not say that an acceptance never makes a pass');
  assert.match(apps, /covers only the failure that was named/i, 'it does not say that an acceptance covers only the named failure');
  assert.match(apps, /takes its state from the observed outcome of its Cases and from nothing stored about the defect/i, 'it does not say that a defect kind takes its state from the observed outcome');
  assert.match(apps, /Accepting that a Control fails is not|A kind that accepts a Control that fails is not a kind that accepts a defect/i, 'it does not keep accepting a Control failure apart from accepting a defect');
  assert.match(apps, /neither reads the other/i, 'it does not say that neither list reads the other');
  assert.match(apps, /Cases own their references[\s\S]*reverse relation is computed/i, 'it does not say that Cases own their references and the reverse is computed');
  assert.match(apps, /nothing skips it, nothing inverts it, and UNKNOWN is never an acceptable failure/i, 'it does not say that every Case runs and a red stays red');
}
