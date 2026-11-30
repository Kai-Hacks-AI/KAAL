// Case release/T1917 tests: release/C227. The body of a SYNC makes conflict resolutions visible, carries the idempotency marker and is read by the Dispatcher as a SYNC.
import assert from 'node:assert/strict';
import { stepOf } from '../../05-src/promotion-raise/final-step.mjs';
import { syncBody, syncMarker } from '../../05-src/promotion-raise/sync-body.mjs';
import { M1 } from './facts.mjs';
export const id = 'release/T1917';
export const tests = ['release/C227'];
export const title = 'a SYNC body is a SYNC to the Dispatcher, carries the marker of collector and main, shows every conflict resolution as a diff, and refuses what is not a collector, a commit or a resolution';
export async function run() {
  const none = syncBody({ collector: 'kaal/release/b', main: M1 });
  assert.ok(none.ok);
  assert.equal(stepOf(none.body), 'SYNC');
  assert.ok(none.body.includes(syncMarker('kaal/release/b', M1)));
  assert.ok(/No file had a conflict/.test(none.body) && /not a verified integration/.test(none.body));
  const some = syncBody({ collector: 'kaal/release/b', main: M1, conflicts: [{ file: 'a/b.md', diff: '-x\n+y' }] });
  assert.ok(some.ok && some.body.includes('### a/b.md') && some.body.includes('```diff\n-x\n+y\n```'));
  assert.equal(stepOf(some.body), 'SYNC', 'the conflict chapters are sections, not chapters');
  assert.equal(syncBody({ collector: 'main', main: M1 }).ok, false);
  assert.equal(syncBody({ collector: 'kaal/release/b', main: 'abc' }).ok, false);
  assert.equal(syncBody({ collector: 'kaal/release/b', main: M1, conflicts: [{ file: 'a' }] }).ok, false);
}
