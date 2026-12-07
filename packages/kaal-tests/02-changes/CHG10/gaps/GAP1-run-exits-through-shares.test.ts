/*---
id: TC64
guid: f2765902-bb96-4c0b-a2ad-e1ad54313ebe
verifies: [5bc1ac74-1a36-4601-8425-5c9f7a289f4c]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG10. It tests the delta itself and neither runs nor reads another Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

// The meaning of the codes belongs to SHARES; this Case only names the evidence it expects and asks SHARES for the code.
const shares = await import('@kaihacksai/kaal-shares');
const codeFor = (outcome: 'PASS' | 'FAIL' | 'UNKNOWN') => shares.exitCodeOf(shares.createResult({ tool: 'kaal-tests run', kind: 'deterministic', execution: 'COMPLETED', outcome }));
const ERROR = shares.exitCodeOf(shares.createResult({ tool: 'kaal-tests run', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'X', message: 'x' }] }));

const pkg = join(import.meta.dirname, '..', '..', '..');
const bin = () => join(pkg, Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0]);

test('GAP1: a thrown error is UNKNOWN and a missing file is ERROR', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-gap1r-'));
  const file = join(dir, 'boom.test.mjs');
  writeFileSync(file, "import {test} from 'node:test';test('boom',()=>{throw new Error('x');});\n");
  assert.equal(spawnSync(process.execPath, [bin(), 'run', file], { encoding: 'utf8', env }).status, codeFor('UNKNOWN'), 'UNKNOWN');
  assert.equal(spawnSync(process.execPath, [bin(), 'run', join(dir, 'missing.test.mjs')], { encoding: 'utf8', env }).status, ERROR, 'ERROR');
});
