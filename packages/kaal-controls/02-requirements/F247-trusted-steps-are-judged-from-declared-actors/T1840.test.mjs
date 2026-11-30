// Case controls/T1840 tests: controls/F247
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const REF = join(pkg, 'skills/kaal-controls/references');
export const id = 'controls/T1840';
export const tests = ['controls/F247'];
export const title = 'the Skill guides the trusted steps in references/trusted-steps.md, reached from adapter.md: the steps a strategy leaves to an automated identity, the inputs and answers, an actor is read by the caller and never verified or acquired, the declaration and identities are the setup\'s, a trusted step authorizes nothing, and no setup named';
export async function run() {
  const guide = join(REF, 'trusted-steps.md');
  assert.ok(existsSync(guide), 'skills/kaal-controls/references/trusted-steps.md is absent');
  const text = readFileSync(guide, 'utf8');
  for (const term of ['judgeTrustedSteps', 'steps', 'trust', 'complete', 'actor', 'action', 'strategy', 'untrusted-actor', 'undeclared-step', 'UNKNOWN', 'ratchet', 'census', 'drift']) assert.ok(text.includes(term), `trusted-steps.md does not name ${term}`);
  assert.match(text, /(never verifies|does not verify|holds no credential)/i, 'trusted-steps.md does not say the library verifies no identity and holds no credential');
  assert.match(text, /(setup'?s?|setup)[^.]*(declaration|identities|permissions)|(declaration|identities|permissions)[^.]*(setup|adopter)/i, 'trusted-steps.md does not leave the declaration and identities to the setup');
  assert.match(text, /(afresh|again|fresh)[^.]*(before|just before)[^.]*act|just before it acts/i, 'trusted-steps.md does not keep the fresh judgement before a correction');
  assert.match(text, /never corrected/i, 'trusted-steps.md does not say an undeclared live item is never corrected');
  assert.match(text, /not an authorization|authorizes nothing/i, 'trusted-steps.md does not say a trusted step is no authorization');
  assert.match(text, /UNKNOWN is not trusted/i, 'trusted-steps.md does not say UNKNOWN is not trusted');
  assert.doesNotMatch(text, /KAAL|GitHub|\.github|workflow|ruleset|pull request|Release|WIRE|Promot|\bApp\b/, 'trusted-steps.md is not setup-agnostic');
  assert.ok(readFileSync(join(REF, 'adapter.md'), 'utf8').includes('trusted-steps.md'), 'adapter.md does not lead to trusted-steps.md');
}
