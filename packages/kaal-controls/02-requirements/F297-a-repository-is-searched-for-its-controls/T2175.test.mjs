// Case controls/T2175 tests: controls/F297
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const lib = async (f) => import(pathToFileURL(join(skill, 'scripts/lib', f)).href);
const item = (o = {}) => { const f = { id: 'shop/CTL1', title: 'price approval', description: 'A price change is approved by a second person.', type: 'directive', status: 'designed', ...o }; return '---\n' + Object.entries(f).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n# ' + f.id + '\n'; };
const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
export const id = 'controls/T2175';
export const tests = ['controls/F297'];
export const title = 'discovering-controls.md puts the four questions, the draft and unknown-not-absent with fallbacks that work alone, declaring-controls.md points to it, SKILL.md is unchanged, and the trial has its protocol, rubric and a fixture without the vocabulary of KAAL';
export async function run() {
  assert.ok(existsSync(join(skill, 'references/discovering-controls.md')), 'references/discovering-controls.md is absent');
  const guide = readFileSync(join(skill, 'references/discovering-controls.md'), 'utf8');
  for (const [what, re] of [
    ['the four questions', /states the rule[\s\S]*stops a breach[\s\S]*reveals that a breach happened[\s\S]*puts the wanted state back/i],
    ['naming a control by what it controls', /name the control by what it controls/i],
    ['asking what each is for and that a control with no answer is a finding', /control with no answer is a finding/i],
    ['the pairings', /rule that nothing detects[\s\S]*detection that nobody acts on[\s\S]*prevention with no way back/i],
    ['a draft for the owner to accept', /draft declaration for its owner to accept/i],
    ['no status above designed and no operation', /claims no status above `designed` and no operation/i],
    ['unknown and never absent', /unknown, never absent/i],
    ['what was asked and of whom', /what was asked and of whom/i],
    ['the fallback for the Intent', /Without an answer, write the control's own words with `intent:`/],
    ['the fallback for the stations', /any station name the control states/i],
    ['the fallback for the Cases', /hand the Cases to the finder as `\{ case, tests \}` links/],
    ['that the objects of controls stay fixed', /fixed and are not for a consumer to override/i],
  ]) assert.match(guide, re, `discovering-controls.md does not state ${what}`);
  assert.doesNotMatch(guide, /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai|\bkaal-[a-z]+|\bKAAL\b|GitHub|workflow|ruleset|pull request|hotfix|Hotfix|WIRE|Promot|Exchange/, 'discovering-controls.md names a capability, a record, a control, a path or a platform');
  const decl = readFileSync(join(skill, 'references/declaring-controls.md'), 'utf8');
  for (const [what, re] of [['both forms of the Intent', /`has`[\s\S]*`intent: <one sentence>`[\s\S]*`intentForm`/], ['the free stations', /any name of letters, digits and hyphens[\s\S]*\{ stations: \[\.\.\.\] \}/], ['the links', /\{ links: \[\{ case, tests \}\] \}/], ['the pointer to the guide', /references\/discovering-controls\.md/]]) assert.match(decl, re, `declaring-controls.md does not state ${what}`);
  assert.doesNotMatch(readFileSync(join(skill, 'SKILL.md'), 'utf8'), /discovering-controls/, 'SKILL.md names the guide: it is at its word limit and is not changed');
  const trial = join(pkg, '00-changes/C308-controls-found-in-any-repository/trial');
  const protocol = readFileSync(join(trial, 'protocol.md'), 'utf8');
  for (const [what, re] of [['that the agent did not write the guide', /did not write the guide/i], ['two runs, with and without the guide', /one with .*available and one with the Skill as it is without it/i], ['a judge other than the agent', /someone other than the agent that gave it/i], ['that the result is recorded whatever it shows', /recorded whatever it shows/i]]) assert.match(protocol, re, `the protocol does not state ${what}`);
  const rubric = readFileSync(join(trial, 'rubric.md'), 'utf8');
  assert.equal((rubric.match(/^\d\. \*\*/gm) ?? []).length, 5, 'the rubric does not have five points');
  for (const w of ['four questions', 'what they control', 'consumer', 'Unknown, not absent', 'designed']) assert.ok(rubric.includes(w), `the rubric does not name ${w}`);
  const fixture = walk(join(trial, 'consumer-repo'));
  assert.ok(fixture.length >= 4, 'the fixture has fewer than four files');
  for (const f of fixture) assert.doesNotMatch(readFileSync(f, 'utf8'), /KAAL|kaal|Developing|Collecting|Integrating|Hotfixing|Wiring|Promoting|Publishing|\bPLAN\b|\bCTL\d*\b|\b[CITF]\d{2,}\b|\.github|packages\/|engineering\/|Intent|Requirement/, `the fixture file ${f} uses the vocabulary of KAAL`);
}
