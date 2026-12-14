/*---
id: TC666
guid: 789ab3bc-72a7-454b-b137-48a74ce1eb98
verifies: [4dedface-2db1-489c-acc8-c7ab0260d5cf]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, world } from './outdated-hint.fixture.ts';

const src = 'engineering/13-source/github/workflows/x.yml';
const wf = (lines: string[]) => ({ [src]: 'jobs:\n  a:\n    steps:\n' + lines.map((l) => '      - uses: ' + l).join('\n') + '\n' });
const S = 'a'.repeat(40), T = 'b'.repeat(40);
const ask = (line: string, gh: Record<string, string>) => run(world({ files: wf([line]), gh }), [src]);

test('GAP3: a newer release gets a hint when the comment is proven to be the pin', () => {
  const a = ask(`actions/checkout@${S} # v4.1.0`, { 'actions/checkout__v4.1.0': S, 'actions/checkout': 'v4.2.0' });
  assert.equal(a.code, 0); assert.match(a.out, /^hint: engineering\/13-source\/github\/workflows\/x\.yml: actions\/checkout v4\.1\.0 -> v4\.2\.0$/m);
});
test('GAP3: the same release, and a pinned version newer than the latest release, give no hint', () => {
  assert.ok(!/->/.test(ask(`actions/checkout@${S} # v4.2.0`, { 'actions/checkout__v4.2.0': S, 'actions/checkout': 'v4.2.0' }).out));
  const b = ask(`actions/checkout@${S} # v4.10.0`, { 'actions/checkout__v4.10.0': S, 'actions/checkout': 'v4.9.0' });
  assert.ok(!/->|UNKNOWN/.test(b.out), 'newer pinned is not outdated: ' + b.out);
});
test('GAP3: versions are compared as versions, not as text', () => {
  const a = ask(`actions/checkout@${S} # v4.9.0`, { 'actions/checkout__v4.9.0': S, 'actions/checkout': 'v4.10.0' });
  assert.match(a.out, /actions\/checkout v4\.9\.0 -> v4\.10\.0/);
});
test('GAP3: a comment that is not the pin is UNKNOWN and is not compared', () => {
  const a = ask(`actions/checkout@${S} # v4.1.0`, { 'actions/checkout__v4.1.0': T, 'actions/checkout': 'v9.0.0' });
  assert.match(a.out, /^hint: .*actions\/checkout UNKNOWN \(.*does not match/m); assert.ok(!/->/.test(a.out), a.out);
});
test('GAP3: a major-only comment is outdated only when a newer major exists', () => {
  assert.ok(!/->/.test(ask(`actions/checkout@${S} # v4`, { 'actions/checkout__v4': S, 'actions/checkout': 'v4.2.0' }).out));
  assert.match(ask(`actions/checkout@${S} # v3`, { 'actions/checkout__v3': S, 'actions/checkout': 'v4.2.0' }).out, /actions\/checkout v3 -> v4\.2\.0/);
});
test('GAP3: an unreadable tag or latest release, or a missing comment, is UNKNOWN; local actions are skipped', () => {
  assert.match(ask(`owner/gone@${S} # v1.0.0`, {}).out, /owner\/gone UNKNOWN \(/);
  assert.match(ask(`actions/checkout@${S} # v4.1.0`, { 'actions/checkout__v4.1.0': S }).out, /actions\/checkout UNKNOWN \(.*latest release/);
  const n = ask(`actions/checkout@${S}`, { 'actions/checkout': 'v4.2.0' }); assert.match(n.out, /actions\/checkout UNKNOWN \(no version comment/); assert.equal(n.code, 0);
  const l = ask('./.github/actions/setup-env', {}); assert.ok(!/setup-env/.test(l.out) && l.ghCalls.length === 0, l.out);
});
