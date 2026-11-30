// Case controls/T1839 tests: controls/F247
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/trusted-steps.mjs');
export const id = 'controls/T1839';
export const tests = ['controls/F247'];
export const title = 'judgeTrustedSteps passes a step whose actor is declared for its strategy and action, fails each step with another actor or an undeclared action and names it, judges every step on its own, and says UNKNOWN, never a pass or a fail, for what is incomplete, unreadable or repeated';
const step = (id, strategy = 'ratchet', action = 'tighten', actor = 'bot-a') => ({ id, strategy, action, actor });
export async function run() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/trusted-steps.mjs is absent');
  const m = await import(pathToFileURL(FILE).href);
  assert.equal(typeof m.judgeTrustedSteps, 'function', 'trusted-steps.mjs exports no judgeTrustedSteps');
  const trust = [{ strategy: 'ratchet', action: 'tighten', actor: 'bot-a' }, { strategy: 'drift', action: 'correct', actor: 'bot-b' }, { strategy: 'drift', action: 'correct', actor: 'bot-c' }];
  const j = (o) => m.judgeTrustedSteps({ complete: true, steps: [], trust, ...o });
  // trusted
  let r = j({ steps: [step('s1'), step('s2', 'drift', 'correct', 'bot-b'), step('s3', 'drift', 'correct', 'bot-c')] });
  assert.deepEqual([r.verdict, r.findings], ['PASS', []], 'steps by declared actors did not pass');
  assert.deepEqual(j({ steps: [] }).verdict, 'PASS', 'no steps did not pass');
  // another actor, an undeclared action, each named, in the order of the ids, each judged on its own
  r = j({ steps: [step('s9', 'ratchet', 'tighten', 'bot-b'), step('s1'), step('s4'), step('s5', 'census', 'gather', 'bot-a'), step('s3', 'drift', 'correct', 'someone')] });
  assert.equal(r.verdict, 'FAIL', 'an untrusted step did not fail');
  assert.deepEqual(r.findings, [
    { kind: 'untrusted-actor', id: 's3', actor: 'someone' },
    { kind: 'undeclared-step', id: 's5', strategy: 'census', action: 'gather' },
    { kind: 'untrusted-actor', id: 's9', actor: 'bot-b' },
  ], 'the untrusted steps are not named, or not in the order of their ids, or a trusted step hid one');
  assert.equal(j({ steps: [step('s1', 'ratchet', 'tighten', 'Bot-a')] }).verdict, 'FAIL', 'actors were compared with case folding');
  assert.equal(j({ steps: [step('s1', 'ratchet', 'tighten', 'bot-a ')] }).verdict, 'FAIL', 'actors were compared after trimming');
  assert.equal(j({ steps: [step('s1', 'drift', 'tighten', 'bot-a')] }).verdict, 'FAIL', 'an actor trusted for one strategy was trusted for another');
  assert.deepEqual(j({ steps: [step('s1', 'ratchet', 'gather', 'bot-a')] }).findings, [{ kind: 'undeclared-step', id: 's1', strategy: 'ratchet', action: 'gather' }], 'an actor trusted for one action was trusted for another');
  // UNKNOWN names the cause, is never a pass or a fail, and wins over an untrusted step
  const bad = [
    j({ complete: undefined }), j({ complete: false, steps: [step('s1', 'x', 'y', 'z')] }), j({ complete: 'yes' }), j({ complete: 1 }),
    j({ steps: undefined }), j({ steps: 'a' }), j({ steps: [null] }), j({ steps: [{ id: 's1', strategy: 'ratchet', action: 'tighten' }] }), j({ steps: [step('')] }), j({ steps: [{ ...step('s1'), actor: 3 }] }),
    j({ steps: [step('s1'), step('s1', 'drift', 'correct', 'bot-b')] }),
    j({ trust: undefined }), j({ trust: 'a' }), j({ trust: [{ strategy: 'ratchet', action: 'tighten' }] }), j({ trust: [{ ...trust[0], actor: '' }] }), j({ trust: [trust[0], trust[0]] }),
    m.judgeTrustedSteps(), m.judgeTrustedSteps({}),
  ];
  for (const u of bad) {
    assert.equal(u.verdict, 'UNKNOWN', `${JSON.stringify(u)} was not UNKNOWN`);
    assert.deepEqual(u.findings, [], 'an UNKNOWN answer carries findings');
    assert.ok(typeof u.reason === 'string' && u.reason, 'an UNKNOWN answer names no cause');
  }
}
