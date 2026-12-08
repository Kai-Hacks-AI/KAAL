/*---
id: TC40
guid: a7c34e4e-9b1d-4f55-8d0a-0c6d1f0c5b27
verifies: [b04a3d78-cc0a-4e32-ab3b-142733105c82]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { GUID, definition, evalFolder, marker, runJson, withKaal } from './eval-folder.ts';

type Verdict = { exit: number | null; outcome?: string; codes: string[]; guid?: unknown };
function verify(dir: string): Verdict {
  const r = run(['verify', 'eval', dir]);
  const result = lastResult(r.stdout) as (ReturnType<typeof lastResult> & { detail?: { guid?: unknown } }) | undefined;
  return { exit: r.status, outcome: result?.outcome, codes: (result?.diagnostics ?? []).map((d) => d.code), guid: result?.detail?.guid };
}

test('GAP3: the run setup lives in evals.json: digests, arms and expected UNKNOWN rows', () => {
  const missing: [string, Record<string, unknown>][] = [
    ['SETUP_MISSING', { digests: undefined }],
    ['SETUP_MISSING', { digests: {} }],
    ['SETUP_MISSING', { arms: undefined }],
    ['SETUP_MISSING', { expectedUnknown: undefined }],
  ];
  for (const [code, patch] of missing) {
    const v = verify(evalFolder(withKaal(patch), true));
    assert.equal(v.exit, 1, JSON.stringify(patch));
    assert.ok(v.codes.includes(code), `${code} in ${v.codes}`);
  }
});

test('GAP3: several arms each say what the pair could show, or one arm stays', () => {
  const unexplained = verify(evalFolder(withKaal({ arms: [{ id: 'A' }, { id: 'B' }] }), true));
  assert.equal(unexplained.exit, 1);
  assert.ok(unexplained.codes.includes('ARMS_UNEXPLAINED'), String(unexplained.codes));
  assert.equal(verify(evalFolder(withKaal({ arms: [{ id: 'A' }] }), true)).exit, 0);
});

test('GAP3: the definition is model-agnostic and holds no binary', () => {
  const named = verify(evalFolder(withKaal({ model: 'some-model' }), true));
  assert.equal(named.exit, 1);
  assert.ok(named.codes.includes('NOT_AGNOSTIC'), String(named.codes));
  const bin = verify(evalFolder({ 'pilot/1/tool.tgz': 'x' }, true));
  assert.equal(bin.exit, 1);
  assert.ok(bin.codes.includes('BINARY_IN_DEFINITION'), String(bin.codes));
});
