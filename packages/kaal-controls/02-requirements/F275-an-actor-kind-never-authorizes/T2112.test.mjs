// Case controls/T2112 tests: controls/F275
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2112';
export const tests = ['controls/F275'];
export const title = 'an actor is allowed only when the consumer policy names it for the strategy; the kind alone, an unknown kind, an unknown strategy and a contradictory policy never allow';
export async function run() {
  assert.ok(existsSync(join(pkg, 'skills/kaal-controls/scripts/haptic.mjs')), 'haptic.mjs is absent');
  const { decideActor } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/haptic.mjs')).href);
  const a = { kind: 'program', id: 'dispatcher' };
  const p = (...e) => e.map(([actor, strategy, effect = 'allow']) => ({ actor, strategy, effect }));
  const d = (actor, strategy, policy) => decideActor({ actor, strategy, policy });
  assert.equal(d(a, 'dispatch', p(['dispatcher', 'dispatch'])).act, 'allow');
  const no = (r, cause) => { assert.equal(r.act, 'no-act'); assert.equal(r.cause, cause); };
  no(d(a, 'dispatch', []), 'unknown');
  no(d(a, 'dispatch', p(['other', 'dispatch'])), 'unknown');
  no(d(a, 'approve', p(['dispatcher', 'dispatch'])), 'unknown');
  no(d({ kind: 'human', id: 'kai' }, 'approve', p(['dispatcher', 'approve'])), 'unknown');
  no(d({ kind: 'robot', id: 'x' }, 'dispatch', p(['x', 'dispatch'])), 'unknown');
  no(d(a, 'nonsense', p(['dispatcher', 'nonsense'])), 'unknown');
  no(d(a, 'dispatch', p(['dispatcher', 'dispatch'], ['dispatcher', 'dispatch', 'deny'])), 'unknown');
  const input = { actor: a, strategy: 'dispatch', policy: p(['dispatcher', 'dispatch'], ['kai', 'approve']) };
  const snap = JSON.stringify(input);
  const r1 = decideActor(input);
  assert.equal(JSON.stringify(input), snap, 'the inputs were changed');
  assert.deepEqual(decideActor({ ...input, policy: [...input.policy].reverse() }), r1, 'the order changed the decision');
}
