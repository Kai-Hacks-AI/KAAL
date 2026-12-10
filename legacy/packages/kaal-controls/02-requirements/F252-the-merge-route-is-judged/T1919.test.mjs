// Case controls/T1919 tests: controls/F252
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const REF = join(pkg, 'skills/kaal-controls/references');
export const id = 'controls/T1919';
export const tests = ['controls/F252'];
export const title = 'the Skill guides the merge route in references/merge-route.md, reached from adapter.md: the two routes, the inputs and verdicts, the policy that the setup supplies, advice only, UNKNOWN is not allowed, and no setup named';
export async function run() {
  const guide = join(REF, 'merge-route.md');
  assert.ok(existsSync(guide), 'skills/kaal-controls/references/merge-route.md is absent');
  const text = readFileSync(guide, 'utf8');
  for (const term of ['judgeMergeRoute', 'auto', 'direct', 'policy', 'complete', 'UNKNOWN', 'allowed', 'direct-merge-not-allowed']) assert.ok(text.includes(term), `merge-route.md does not name ${term}`);
  assert.match(text, /default/i, 'merge-route.md does not say auto is the default');
  assert.match(text, /(without auto-merge|skips the wait|cannot skip)/i, 'merge-route.md does not say why direct is the exception');
  assert.match(text, /(setup|you)[^.]*supplies?[^.]*kinds/i, 'merge-route.md does not say the setup supplies the kinds that may merge directly');
  assert.match(text, /(merges nothing|blocks nothing|advice)/i, 'merge-route.md does not say the verdict is advice');
  assert.match(text, /UNKNOWN[^.]*(not allowed|never allowed|allows nothing)/i, 'merge-route.md does not say UNKNOWN is not allowed');
  assert.match(text, /(review|required checks)[^.]*(other|separate|not judged)/i, 'merge-route.md does not leave reviews and checks to other judgements');
  assert.doesNotMatch(text, /KAAL|GitHub|\.github|workflow|ruleset|pull request|hotfix|Hotfix|WIRE|Promot/, 'merge-route.md is not setup-agnostic');
  assert.ok(readFileSync(join(REF, 'adapter.md'), 'utf8').includes('merge-route.md'), 'adapter.md does not lead to merge-route.md');
}
