// Case controls/T2109 tests: controls/F273
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2109';
export const tests = ['controls/F273'];
export const title = 'A231 states Dispatch Work on its own (purpose, conditions, decision with UNKNOWN never authorizing, invariants, boundaries), tells strategy, actor and realization apart, and names what the consumer owns, makes all-PASS a building block, states the expected Control Set of Dispatch as a candidate, retires stale work by a corrective action and keeps KAAL realizations illustrative';
export function run() {
  const text = readFileSync(join(pkg, '03-architecture/A231-dispatch-work-strategy/A231.md'), 'utf8');
  const m = /```json relations\n([\s\S]*?)\n```/.exec(text);
  assert.ok(m, 'A231 has no relations record');
  const r = JSON.parse(m[1]);
  assert.equal(r.strategy, 'dispatch'); assert.equal(r.family, 'act'); assert.equal(r['app-is-control'], false);
  assert.equal(r.deterministic, true); assert.equal(r['hidden-reasoning'], false);
  for (const k of ['purpose', 'conditions', 'invariants']) assert.ok(r[k] && r[k].length > 0, `${k} is stated`);
  assert.deepEqual(r.decision, { allow: 'controls-give-go', refuse: 'no-act-and-name-the-cause', unknown: 'no-act' });
  assert.deepEqual(r.boundaries, { judges: 'controls', acts: 'actor', mechanics: 'hosting', supplies: 'consumer' });
  assert.deepEqual(Object.keys(r.definitions), ['strategy', 'actor', 'realization']);
  assert.ok(r.realizations.every((x) => x.status === 'illustrative' && x.universal === false));
  assert.ok(!('controls' in r) && !('series' in r), 'the strategy fixes no series of Controls');
  assert.equal(r.receives, 'authorization');
  assert.deepEqual(r['consumer-owns'], ['readiness', 'sequencing', 'priority', 'capacity', 'composition']);
  assert.deepEqual(r.composition, { 'all-pass': 'building-block', 'invariant-of-dispatch': false });
  assert.deepEqual(r['stale-work'], { 'identified-by': 'judge', 'retired-by': 'corrective-action-through-hosting', 'fourth-strategy': false });
  assert.deepEqual(r['control-set'], { pattern: 'expected-control-set-per-act-strategy', owner: 'controls', dispatch: { name: 'raise', status: 'candidate', mandatory: false, exhaustive: false, members: ['ready', 'accept', 'insert', 'stationary', 'executed'], 'simultaneous-pass-required': false } });
  assert.deepEqual(r.performer, ['human', 'agent', 'program']);
  assert.equal(JSON.stringify(r).match(/github|pull-request|check-run|promotion|sync|collector/i), null, 'the record names a platform or a KAAL object');
}
