/*---
id: TC32
guid: bb4b89cc-003a-4afd-b804-9f2a8d6c068f
verifies: [24b16c3d-e957-42b6-93f3-e8eb95023f72]
---*/
// Target Test Case of REQ22: a Change is of a type, aligned to ITIL, and the public check reports a type or a template it does not know.
// RED at this PLAN: the check reports no REQ22 facts yet. It verifies through the public check and reads no internals. Fixtures are built at run time. It runs no other Test Case.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { check } from '../13-source/skills/kaal-changes/libs/check.ts';

const meta = (id: string, guid: string, extra = '') => `---\nid: ${id}\nguid: ${guid}\n${extra}---\n`;
function put(root: string, f: string, text: string) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }
function pkg(record: string) {
  const root = mkdtempSync(join(tmpdir(), 'tc32-'));
  put(root, '02-changes/CHG1/change.md', meta('CHG1', randomUUID(), record));
  return root;
}
const facts = (root: string) => check(root).filter((f) => (f.rule as string) === 'REQ22');

test('TC32: a record with no type, or with a known type and template, yields no fact', () => {
  assert.deepEqual(facts(pkg('')), [], 'absent means normal');
  for (const type of ['normal', 'emergency']) assert.deepEqual(facts(pkg(`type: ${type}\n`)), [], type);
  assert.deepEqual(facts(pkg('type: standard\ntemplate: wire\n')), []);
  assert.deepEqual(facts(pkg('type: standard\ntemplate: sync\n')), [], 'sync is a template of CHANGES (CHG13)');
});

test('TC32: a type that is none of the three is reported with the value as written', () => {
  const got = facts(pkg('type: urgent\n'));
  assert.equal(got.length, 1);
  assert.deepEqual([got[0]!.element, got[0]!.found, got[0]!.expected], ['02-changes/CHG1/change.md', 'urgent', 'normal, standard or emergency']);
});

test('TC32: a standard Change with no template, or a template CHANGES does not know, is reported', () => {
  assert.deepEqual(facts(pkg('type: standard\n')).map((f) => [f.found, f.expected]), [['none', 'a template of CHANGES (wire or sync)']]);
  assert.deepEqual(facts(pkg('type: standard\ntemplate: plan\n')).map((f) => [f.found, f.expected]), [['plan', 'a template of CHANGES (wire or sync)']]);
});
