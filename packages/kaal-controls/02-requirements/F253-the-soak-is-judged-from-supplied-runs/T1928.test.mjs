// Case controls/T1928 tests: controls/F253
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const REF = join(pkg, 'skills/kaal-controls/references');
export const id = 'controls/T1928';
export const tests = ['controls/F253'];
export const title = 'the Skill guides the soak judge in references/soak-judge.md, reached from soak.md: the runs, need and complete, what counts and why a revision counts once, the three answers, a proof is evidence and not correctness, the setup supplies the number, nothing is retrieved, the anti-pattern KAOS, and no setup named';
export async function run() {
  const guide = join(REF, 'soak-judge.md');
  assert.ok(existsSync(guide), 'skills/kaal-controls/references/soak-judge.md is absent');
  const text = readFileSync(guide, 'utf8');
  for (const term of ['judgeSoak', 'runs', 'need', 'complete', 'revision', 'applied', 'verdict', 'soaked', 'soak-short', 'UNKNOWN', 'KAOS']) assert.ok(text.includes(term), `soak-judge.md does not name ${term}`);
  assert.match(text, /(once|distinct)/i, 'soak-judge.md does not say a revision counts once');
  assert.match(text, /(setup|you)[^.]*supplies?[^.]*(number|need)/i, 'soak-judge.md does not say the setup supplies the number');
  assert.match(text, /(retrieves nothing|reads nothing|does not retrieve|does not read)/i, 'soak-judge.md does not say the library retrieves nothing');
  assert.match(text, /(not correctness|not of correctness|neither correct)/i, 'soak-judge.md does not say a proof is not correctness');
  assert.match(text, /UNKNOWN[^.]*(not soaked|never soaked|never a pass)/i, 'soak-judge.md does not say UNKNOWN is not soaked');
  assert.doesNotMatch(text, /KAAL|GitHub|\.github|workflow|ruleset|pull request|Release|WIRE|Promot/, 'soak-judge.md is not setup-agnostic');
  const soak = join(REF, 'soak.md');
  assert.ok(existsSync(soak) && readFileSync(soak, 'utf8').includes('soak-judge.md'), 'soak.md does not lead to soak-judge.md');
}
