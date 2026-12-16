/*---
id: TC82
guid: 98c4460d-459b-496e-b8ed-b1c2e53da6a6
verifies: [76eb0fb4-4a94-4b60-a008-84d636344eee]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { evalFolder, withKaal, definition } from '../../../11-requirements/test-cases/fixtures/eval-folder.ts';

const verify = (directory: string) => {
  const r = run(['verify', 'eval', directory, '--definition']);
  const result = lastResult(r.stdout);
  return { exit: r.status, outcome: result?.outcome, diagnostics: result?.diagnostics ?? [], codes: [...new Set((result?.diagnostics ?? []).map((d) => d.code))] };
};
const INTENT_A = '5b0f6a52-1c1e-4a55-9f7b-0a1b2c3d4e51';
const INTENT_B = '9e8d7c6b-5a49-4382-b1a0-9f8e7d6c5b42';
const ARCH_A = '7a9c1e3b-5d7f-4a1c-b3e5-0f2a4c6e8b90';
const write = (folder: string, name: string, file: string, entries: string[]) => {
  const path = join(dirname(folder), name, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, entries.map((g, i) => `---\nid: X${i + 1}\nguid: ${g}\n---\n\nText ${i + 1}.\n`).join('\n'));
};
const intents = (folder: string, ...guids: string[]) => write(folder, '10-intent', 'intent.md', guids);
const architecture = (folder: string, ...guids: string[]) => write(folder, '12-architecture', 'arch.md', guids);
const base = definition();
const task = (patch: Record<string, unknown> = {}) => ({ ...(base.kaal as any).tasks[1], intent: [INTENT_A], ...patch });
// Task 1 cites intent A; the evaluation as a whole also exercises intent B, and says how.
const evalLevel = (entries: unknown) => withKaal({ tasks: { 1: task() }, intent: entries });

test('GAP2: an intent that the evaluation as a whole exercises, stated with how, is covered and raises no diagnostic', () => {
  const folder = evalFolder(evalLevel([{ guid: INTENT_B, covers: 'The four arms compared on the same tasks show whether the guidance improves agent performance.' }]));
  intents(folder, INTENT_A, INTENT_B);
  const v = verify(folder);
  assert.deepEqual(v.codes, [], JSON.stringify(v));
  assert.equal(v.exit, 0);
});

test('GAP2: an eval-level intent states how the evaluation exercises it, else FAIL INTENT_INVALID', () => {
  for (const covers of [undefined, '', '   ']) {
    const folder = evalFolder(evalLevel([{ guid: INTENT_B, covers }]));
    intents(folder, INTENT_A, INTENT_B);
    const v = verify(folder);
    assert.equal(v.exit, 1, JSON.stringify({ covers, ...v }));
    assert.ok(v.codes.includes('INTENT_INVALID'), `${v.codes}`);
  }
});

test('GAP2: an eval-level guid in none of the intent files is FAIL INTENT_UNKNOWN, and a guid of architecture or source is FAIL TASK_SOURCE', () => {
  const unknown = evalFolder(evalLevel([{ guid: INTENT_B, covers: 'x' }]));
  intents(unknown, INTENT_A);
  const u = verify(unknown);
  assert.equal(u.exit, 1, JSON.stringify(u));
  assert.ok(u.codes.includes('INTENT_UNKNOWN'), `${u.codes}`);
  const below = evalFolder(evalLevel([{ guid: ARCH_A, covers: 'x' }]));
  intents(below, INTENT_A);
  architecture(below, ARCH_A);
  const b = verify(below);
  assert.equal(b.exit, 1, JSON.stringify(b));
  assert.ok(b.codes.includes('TASK_SOURCE') && !b.codes.includes('INTENT_UNKNOWN'), `${b.codes}`);
});

test('GAP2: an eval-level statement never replaces a task\'s own citation: a task that cites no intent is still FAIL TASK_INTENT_MISSING', () => {
  const folder = evalFolder(withKaal({ tasks: { 1: task({ intent: [] }) }, intent: [{ guid: INTENT_A, covers: 'Everything.' }] }));
  intents(folder, INTENT_A);
  const v = verify(folder);
  assert.equal(v.exit, 1, JSON.stringify(v));
  assert.ok(v.codes.includes('TASK_INTENT_MISSING'), `${v.codes}`);
});
