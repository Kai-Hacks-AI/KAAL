/*---
id: TC12
guid: 291d0af3-9c28-43a0-a05f-f08f85b9f3cd
verifies: [386dca60-3365-4ebd-aac7-ce7ec9fef3f6]
---*/
// Change Case of CHG5: it dies with the Change. It runs the gate's public command on its own fixtures and reads exit code and output only.
// A package whose dependency installation failed is marked by `<package>.install-failed` in the reports directory; it must never be judged from a report.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const gate = new URL('../../../ci/tests-gate.mjs', import.meta.url);
const green = { schema: 'kaal-tests/observer@1', cases: { a: 'GREEN' }, execution: { a: 'succeeded' }, complete: true };

function run(affected: string[], files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-gate-'));
  try {
    writeFileSync(join(dir, 'affected.txt'), affected.join('\n') + '\n');
    for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), body);
    return spawnSync(process.execPath, [gate.pathname, join(dir, 'affected.txt'), dir], { encoding: 'utf8' });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('GAP2: a failed installation leaves its package UNKNOWN, never judged from a report, and the other packages stay judged', () => {
  const ok = JSON.stringify(green);
  const onlyBad = run(['pkg-a'], { 'pkg-a.install-failed': 'npm ci failed' });
  assert.notEqual(onlyBad.status, 0, 'a package whose installation failed must not pass');
  assert.match(onlyBad.stderr, /pkg-a[^\n]*install[^\n]*UNKNOWN/i, 'the reason names the package, the installation and UNKNOWN');
  const staleReport = run(['pkg-a'], { 'pkg-a.install-failed': 'npm ci failed', 'pkg-a.json': ok });
  assert.notEqual(staleReport.status, 0, 'a report next to a failed installation is not evidence');
  const mixed = run(['pkg-a', 'pkg-b'], { 'pkg-a.install-failed': 'x', 'pkg-b.json': ok });
  assert.notEqual(mixed.status, 0);
  assert.doesNotMatch(mixed.stderr, /pkg-b/, 'a package with a trustworthy GREEN report is not blamed');
  assert.equal(run(['pkg-b'], { 'pkg-b.json': ok }).status, 0, 'the other package alone passes');
});
