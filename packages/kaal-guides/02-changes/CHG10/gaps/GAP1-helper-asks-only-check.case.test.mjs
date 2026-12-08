/*---
id: TC42
guid: 52059be4-184a-4ed4-b470-55fb8e81b5a7
verifies: [41117852-4b1d-4e67-a29e-63de0f01b0c2]
---*/
import assert from 'node:assert/strict';
import { chmodSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { conformance } from '../../../11-requirements/test-cases/fixtures/command.mjs';

// SHARES stand-ins: each knows one question and answers the other as an unknown command (an ERROR execution, exit 3).
// They return a distinct outcome per question, so the Case sees which one was asked.
const stub = (knows) => {
  const file = join(mkdtempSync(join(tmpdir(), 'guides-shares-')), 'kaal-shares');
  writeFileSync(file, `#!/usr/bin/env node
const args = process.argv.slice(2);
const asked = args[0] === 'verify' && args[1] === 'result' ? 'verify result' : args[0];
const line = (o) => console.log(JSON.stringify({ schema: 'kaal-shares/result@1', ...o }));
if (asked !== ${JSON.stringify(knows)}) { line({ execution: 'ERROR', diagnostics: [{ code: 'UNKNOWN_COMMAND', message: asked }] }); process.exit(3); }
line({ execution: 'COMPLETED', outcome: 'PASS', detail: { asked } });
`);
  chmodSync(file, 0o755);
  return file;
};

const asking = (bin, run) => {
  const before = process.env.KAAL_SHARES_BIN;
  process.env.KAAL_SHARES_BIN = bin;
  try { return conformance(run); } finally { before === undefined ? delete process.env.KAAL_SHARES_BIN : (process.env.KAAL_SHARES_BIN = before); }
};

const ran = { status: 0, stdout: `${JSON.stringify({ schema: 'kaal-shares/result@1', execution: 'COMPLETED', outcome: 'PASS' })}\n` };

test('GAP1: the helper uses a SHARES that knows only `verify result`', () => {
  const c = asking(stub('verify result'), ran);
  assert.equal(c?.result?.outcome, 'PASS');
  assert.equal(c?.result?.detail?.asked, 'verify result');
});

test('GAP1: the helper still uses a SHARES that knows only `check`', () => {
  const c = asking(stub('check'), ran);
  assert.equal(c?.result?.outcome, 'PASS');
  assert.equal(c?.result?.detail?.asked, 'check');
});

test('GAP1: a SHARES that knows neither gives no verdict, never PASS', () => {
  const c = asking(stub('something else'), ran);
  assert.notEqual(c?.result?.outcome, 'PASS');
});
