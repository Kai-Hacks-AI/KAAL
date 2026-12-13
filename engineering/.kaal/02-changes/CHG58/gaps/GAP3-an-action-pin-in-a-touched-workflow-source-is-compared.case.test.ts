/*---
id: TC666
guid: 789ab3bc-72a7-454b-b137-48a74ce1eb98
verifies: [4dedface-2db1-489c-acc8-c7ab0260d5cf]
---*/
// Change Test Case of CHG58: it dies with the Change. The real outdated-hint.sh runs with stub npm and gh.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { outdated, pkg, run, world } from './outdated-hint.fixture.ts';

const src = 'engineering/13-source/github/workflows/x.yml';
const wf = (lines: string[]) => ({ [src]: 'jobs:\n  a:\n    steps:\n' + lines.map((l) => '      - uses: ' + l).join('\n') + '\n' });
const S = 'a'.repeat(40);

test('GAP3: an older pin gets a hint, a current one nothing', () => {
  const r = world({ files: wf([`actions/checkout@${S} # v4.1.0`, `actions/setup-node@${S} # v4.3.0`]), gh: { 'actions/checkout': 'v4.2.0', 'actions/setup-node': 'v4.3.0' } });
  const a = run(r, [src]); assert.equal(a.code, 0);
  assert.match(a.out, /^hint: engineering\/13-source\/github\/workflows\/x\.yml: actions\/checkout v4\.1\.0 -> v4\.2\.0$/m);
  assert.ok(!/setup-node/.test(a.out), a.out);
});
test('GAP3: a major-only comment is outdated only when the major differs', () => {
  const r = world({ files: wf([`actions/checkout@${S} # v4`, `actions/upload-artifact@${S} # v3`]), gh: { 'actions/checkout': 'v4.2.0', 'actions/upload-artifact': 'v4.6.0' } });
  const a = run(r, [src]); assert.ok(!/actions\/checkout/.test(a.out), a.out); assert.match(a.out, /actions\/upload-artifact v3 -> v4\.6\.0/);
});
test('GAP3: an unreadable latest release or a missing version comment is UNKNOWN; local actions are skipped', () => {
  const r = world({ files: wf([`owner/gone@${S} # v1.0.0`, `actions/checkout@${S}`, './.github/actions/setup-env']), gh: {} });
  const a = run(r, [src]); assert.equal(a.code, 0);
  assert.match(a.out, /^hint: .*owner\/gone UNKNOWN \(/m); assert.match(a.out, /^hint: .*actions\/checkout UNKNOWN \(no version comment/m);
  assert.ok(!/setup-env/.test(a.out) && !/up to date/.test(a.out), a.out);
});
