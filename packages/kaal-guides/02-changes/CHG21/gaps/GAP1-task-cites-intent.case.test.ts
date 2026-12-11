/*---
id: TC76
guid: ff12c127-b45a-4019-b511-05fbb4f7541c
verifies: [77aec5f7-7354-4867-a637-5e780ac3f5a6]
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
// The package's own intent files sit in `10-intent/`, a folder above the eval folder (the package root); they never ship.
const intents = (folder: string, ...guids: string[]) => {
  const file = join(dirname(folder), '10-intent', 'intent.md');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, guids.map((g, i) => `---\nid: INT${i + 1}\nguid: ${g}\n---\n\nIntent ${i + 1}.\n`).join('\n'));
};
const REQ_A = '2c4e6a80-1b3d-4f5a-8c7e-9d0b1a2c3e4f';
const ARCH_A = '7a9c1e3b-5d7f-4a1c-b3e5-0f2a4c6e8b90';
// Requirements sit beside the intents, in the package's `11-requirements/` (the WHAT, weaker than the WHY); architecture in `12-architecture/`.
const requirements = (folder: string, ...guids: string[]) => {
  const file = join(dirname(folder), '11-requirements', 'req1.md');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, guids.map((g, i) => `---\nid: REQ${i + 1}\nguid: ${g}\n---\n\nRequirement ${i + 1}.\n`).join('\n'));
};
const base = definition();
const task = (patch: Record<string, unknown> = {}) => ({ ...(base.kaal as any).tasks[1], ...patch });
const cited = (...guids: string[]) => withKaal({ tasks: { 1: task({ intent: guids }) } });

test('GAP1: a task that cites no intent is FAIL TASK_INTENT_MISSING in the definition check', () => {
  for (const intent of [undefined, []]) {
    const folder = evalFolder(withKaal({ tasks: { 1: task({ intent }) } }));
    intents(folder, INTENT_A);
    const v = verify(folder);
    assert.equal(v.exit, 1, JSON.stringify({ intent, ...v }));
    assert.ok(v.codes.includes('TASK_INTENT_MISSING'), `${v.codes}`);
  }
});

test('GAP1: a cited intent that is not a guid is FAIL INTENT_INVALID', () => {
  const folder = evalFolder(cited('INT1'));
  intents(folder, INTENT_A);
  const v = verify(folder);
  assert.equal(v.exit, 1, JSON.stringify(v));
  assert.ok(v.codes.includes('INTENT_INVALID'), `${v.codes}`);
});

test('GAP1: a task that cites an intent raises neither diagnostic', () => {
  const folder = evalFolder(cited(INTENT_A));
  intents(folder, INTENT_A);
  const v = verify(folder);
  assert.ok(!v.codes.includes('TASK_INTENT_MISSING') && !v.codes.includes('INTENT_INVALID'), `${v.codes}`);
  assert.equal(v.exit, 0, JSON.stringify(v));
});

test('GAP1: a task that cites only a requirement and no intent is still FAIL TASK_INTENT_MISSING', () => {
  const folder = evalFolder(withKaal({ tasks: { 1: task({ requirements: [REQ_A] }) } }));
  intents(folder, INTENT_A);
  requirements(folder, REQ_A);
  const v = verify(folder);
  assert.equal(v.exit, 1, JSON.stringify(v));
  assert.ok(v.codes.includes('TASK_INTENT_MISSING'), `${v.codes}`);
});
