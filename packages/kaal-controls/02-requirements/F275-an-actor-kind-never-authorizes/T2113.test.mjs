// Case controls/T2113 tests: controls/F275
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2113';
export const tests = ['controls/F275'];
export const title = 'every kind (Human, Agent, Program) can be allowed for every strategy of both families by policy alone, and an allowed kind is allowed whichever it is';
export async function run() {
  assert.ok(existsSync(join(pkg, 'skills/kaal-controls/scripts/haptic.mjs')), 'haptic.mjs is absent');
  const { decideActor } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/haptic.mjs')).href);
  const strategies = ['ratchet', 'drift', 'routing', 'assignment', 'approve', 'inspect', 'dispatch'];
  for (const kind of ['human', 'agent', 'program']) for (const s of strategies) {
    const actor = { kind, id: `${kind}-1` };
    const r = decideActor({ actor, strategy: s, policy: [{ actor: actor.id, strategy: s, effect: 'allow' }] });
    assert.equal(r.act, 'allow', `${kind} could not be allowed for ${s}`);
    const none = decideActor({ actor, strategy: s, policy: [] });
    assert.equal(none.act, 'no-act', `${kind} was allowed for ${s} without policy`);
  }
}
