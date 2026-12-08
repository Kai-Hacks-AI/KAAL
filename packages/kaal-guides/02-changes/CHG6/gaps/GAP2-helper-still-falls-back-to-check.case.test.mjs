/*---
id: TC44
guid: 1ca74a34-bf06-4eb7-b77f-e8a00da2b130
verifies: [289e0ad4-df59-45fa-b2c5-487a1781aad8]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG6.
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { conformance } from '../../../11-requirements/test-cases/fixtures/command.mjs';

// A SHARES stand-in that knows one question and answers the other as an unknown command (an ERROR execution, exit 3); it logs what it was asked.
const stub = (knows) => {
  const dir = mkdtempSync(join(tmpdir(), 'guides-shares-'));
  const file = join(dir, 'kaal-shares');
  const log = join(dir, 'asked.log');
  writeFileSync(file, `#!/usr/bin/env node
import { appendFileSync } from 'node:fs';
const args = process.argv.slice(2);
const asked = args[0] === 'verify' && args[1] === 'result' ? 'verify result' : args[0];
appendFileSync(${JSON.stringify(log)}, asked + '\\n');
const line = (o) => console.log(JSON.stringify({ schema: 'kaal-shares/result@1', ...o }));
if (asked !== ${JSON.stringify(knows)}) { line({ execution: 'ERROR', diagnostics: [{ code: 'UNKNOWN_COMMAND', message: asked }] }); process.exit(3); }
line({ execution: 'COMPLETED', outcome: 'PASS', detail: { asked } });
`);
  chmodSync(file, 0o755);
  return { file, log };
};
const asking = (bin, run) => {
  const before = process.env.KAAL_SHARES_BIN;
  process.env.KAAL_SHARES_BIN = bin;
  try { return conformance(run); } finally { before === undefined ? delete process.env.KAAL_SHARES_BIN : (process.env.KAAL_SHARES_BIN = before); }
};
const askedOf = (log) => (existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean) : []);
const ran = { status: 0, stdout: `${JSON.stringify({ schema: 'kaal-shares/result@1', execution: 'COMPLETED', outcome: 'PASS' })}\n` };

test('GAP2: against a SHARES that knows only `check` the helper gives no PASS and never asks `check`', () => {
  const old = stub('check');
  const c = asking(old.file, ran);
  assert.notEqual(c?.result?.outcome, 'PASS');
  assert.deepEqual(askedOf(old.log), ['verify result']);
});

test('GAP2: against a SHARES that knows `verify result` the helper asks only that', () => {
  const current = stub('verify result');
  const c = asking(current.file, ran);
  assert.equal(c?.result?.outcome, 'PASS');
  assert.deepEqual(askedOf(current.log), ['verify result']);
});
