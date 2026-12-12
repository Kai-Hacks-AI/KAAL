/*---
id: TC77
guid: 90afec4f-6a3f-44ab-9c41-eb80f0f623ef
verifies: [03e664b0-590b-46c6-bb8e-25f42bf4d239]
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
const requirements = (folder: string, ...guids: string[]) => {
  const file = join(dirname(folder), '11-requirements', 'req1.md');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, guids.map((g, i) => `---\nid: REQ${i + 1}\nguid: ${g}\n---\n\nRequirement ${i + 1}.\n`).join('\n'));
};
const architecture = (folder: string, ...guids: string[]) => {
  const file = join(dirname(folder), '12-architecture', 'arch.md');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, guids.map((g, i) => `---\nid: ARC${i + 1}\nguid: ${g}\n---\n\nArchitecture ${i + 1}.\n`).join('\n'));
};
const withRefs = (patch: Record<string, unknown>) => withKaal({ tasks: { 1: task({ intent: [INTENT_A], ...patch }) } });
const base = definition();
const task = (patch: Record<string, unknown> = {}) => ({ ...(base.kaal as any).tasks[1], ...patch });
const cited = (...guids: string[]) => withKaal({ tasks: { 1: task({ intent: guids }) } });

test('GAP2: a cited intent that is in none of the package\'s intent files is FAIL INTENT_UNKNOWN', () => {
  const folder = evalFolder(cited(INTENT_B));
  intents(folder, INTENT_A);
  const v = verify(folder);
  assert.equal(v.exit, 1, JSON.stringify(v));
  assert.ok(v.diagnostics.some((d) => d.code === 'INTENT_UNKNOWN' && d.message.includes(INTENT_B)), JSON.stringify(v.diagnostics));
});

test('GAP2: with no intent folder to read, the citation cannot be judged: UNKNOWN INTENT_UNREADABLE, never PASS', () => {
  const v = verify(evalFolder(cited(INTENT_A)));
  assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
  assert.ok(v.codes.includes('INTENT_UNREADABLE'), `${v.codes}`);
});

test('GAP2: an intent of the package that no task exercises is UNKNOWN INTENT_UNCOVERED, and naming it', () => {
  const folder = evalFolder(cited(INTENT_A));
  intents(folder, INTENT_A, INTENT_B);
  const v = verify(folder);
  assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
  assert.ok(v.diagnostics.some((d) => d.code === 'INTENT_UNCOVERED' && d.message.includes(INTENT_B)), JSON.stringify(v.diagnostics));
});

test('GAP2: when every intent is cited and exists, no intent diagnostic is raised', () => {
  const folder = evalFolder(cited(INTENT_A, INTENT_B));
  intents(folder, INTENT_A, INTENT_B);
  const v = verify(folder);
  assert.deepEqual(v.codes.filter((c) => c.startsWith('INTENT_')), []);
  assert.equal(v.exit, 0, JSON.stringify(v));
});

test('GAP2: a task may also cite a requirement of the package, which resolves in 11-requirements, and raises no diagnostic', () => {
  const folder = evalFolder(withRefs({ requirements: [REQ_A] }));
  intents(folder, INTENT_A);
  requirements(folder, REQ_A);
  const v = verify(folder);
  assert.deepEqual(v.codes, [], JSON.stringify(v));
  assert.equal(v.exit, 0);
});

test('GAP2: a cited requirement that is in no requirement file is FAIL REQUIREMENT_UNKNOWN', () => {
  const folder = evalFolder(withRefs({ requirements: [REQ_A] }));
  intents(folder, INTENT_A);
  requirements(folder, '00000000-0000-4000-8000-000000000000');
  const v = verify(folder);
  assert.equal(v.exit, 1, JSON.stringify(v));
  assert.ok(v.codes.includes('REQUIREMENT_UNKNOWN'), `${v.codes}`);
});

test('GAP2: architecture, source or anything below is never a task source: citing it is FAIL TASK_SOURCE', () => {
  for (const field of ['requirements', 'architecture', 'source']) {
    const folder = evalFolder(withRefs({ [field]: [ARCH_A] }));
    intents(folder, INTENT_A);
    architecture(folder, ARCH_A);
    const v = verify(folder);
    assert.equal(v.exit, 1, JSON.stringify({ field, ...v }));
    // A known architecture guid is TASK_SOURCE whatever field it is cited in, requirements included: it is not an unknown requirement.
    assert.ok(v.codes.includes('TASK_SOURCE'), `${field}: ${v.codes}`);
    assert.ok(!v.codes.includes('REQUIREMENT_UNKNOWN'), `${field}: ${v.codes}`);
  }
});

test('GAP2: a known architecture or source guid cited in the intent field is FAIL TASK_SOURCE too, not an unknown intent', () => {
  const folder = evalFolder(withKaal({ tasks: { 1: task({ intent: [INTENT_A, ARCH_A] }) } }));
  intents(folder, INTENT_A);
  architecture(folder, ARCH_A);
  const v = verify(folder);
  assert.equal(v.exit, 1, JSON.stringify(v));
  assert.ok(v.codes.includes('TASK_SOURCE'), `${v.codes}`);
  assert.ok(!v.codes.includes('INTENT_UNKNOWN'), `${v.codes}`);
});
