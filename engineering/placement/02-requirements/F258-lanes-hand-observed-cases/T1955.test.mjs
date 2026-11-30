// Case engineering/T1955 tests: engineering/F258
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const lane = join(repo, 'engineering/placement/lane');
const load = async (f) => {
  assert.ok(existsSync(join(lane, f)), `engineering/placement/lane/${f} does not exist`);
  return import(pathToFileURL(join(lane, f)).href);
};
export const id = 'engineering/T1955';
export const tests = ['engineering/F258'];
export const title = 'a report becomes { complete, observed } for the ratchet, and the composition returns the injected judge\'s answer or blocks without one';
export async function run() {
  const { observe } = await load('observe.mjs');
  const { compose } = await load('compose.mjs');
  const report = { execution: { complete: true }, tests: [{ id: 'a > T1', actual: 'GREEN' }, { id: 'a > T2', actual: 'RED' }, { id: 'a > T3', actual: 'UNKNOWN' }] };
  assert.deepEqual(observe(report), { complete: true, observed: [{ id: 'a > T1', state: 'GREEN' }, { id: 'a > T2', state: 'RED' }, { id: 'a > T3', state: 'UNKNOWN' }] });
  assert.equal(observe({ ...report, execution: { complete: false } }).complete, false, 'an incomplete run is not complete');
  const neutral = { complete: true, observed: [{ id: 'x', state: 'RED' }] };
  assert.deepEqual(observe(neutral), neutral, 'a runner-neutral observation passes through unchanged');
  assert.equal(observe({ complete: false, observed: [] }).complete, false, 'a neutral run that is not complete stays not complete');
  const seen = [];
  const judge = (input) => { seen.push(input); return { verdict: 'PASS', blocked: false, marker: 1 }; };
  const out = compose(report, { baseline: ['a > T2'], previous: ['a > T2'], judgeRedRatchet: judge });
  assert.equal(out.marker, 1, 'the judge\'s answer comes back unchanged');
  assert.deepEqual(Object.keys(seen[0]).sort(), ['baseline', 'complete', 'observed', 'previous']);
  assert.equal(compose(report, { baseline: [], previous: [] }).blocked, true, 'no judge handed over blocks');
}
