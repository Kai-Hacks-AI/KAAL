/*---
id: TC23
guid: 95b3d1dd-5798-4430-8181-4ed5062d1509
verifies: [8f7b5212-9e6f-4ce6-adbc-3b318c2aea1d]
---*/
// Change Case of CHG10: it dies with the Change. It runs Engineering's composition on a fixture package with a stand-in for CONTROLS and reads exit code and output only.
// The command: node debt-check.mjs <package-dir> <report.json>; the stand-in is named by KAAL_CONTROLS_BIN and is called as: check debt <rule.json> <report.json>.
// It judges nothing: the judgement cases are CONTROLS'.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cmd = new URL('../../../ci/debt-check.mjs', import.meta.url);

function run(exit: number) {
  const d = mkdtempSync(join(tmpdir(), 'kaal-debt-'));
  try {
    const ch = join(d, 'pkg/02-changes/CHG1/gaps');
    mkdirSync(ch, { recursive: true });
    writeFileSync(join(ch, 'GAP1-x.md'), '---\nid: GAP1\nguid: gap-1\n---\n');
    writeFileSync(join(ch, 'GAP1-x.case.test.ts'), '/*---\nid: TC1\nguid: case-gap\nverifies: [gap-1]\n---*/\n');
    writeFileSync(join(d, 'report.json'), '{"schema":"kaal-tests/observer@1","cases":{},"execution":{},"complete":true}');
    const stub = join(d, 'controls.mjs');
    writeFileSync(stub, `#!/usr/bin/env node\nimport { readFileSync, writeFileSync } from 'node:fs';\nwriteFileSync(${JSON.stringify(join(d, 'called.json'))}, JSON.stringify({ argv: process.argv.slice(2), rule: JSON.parse(readFileSync(process.argv[4], 'utf8')) }));\nconsole.log('{"schema":"kaal-shares/result@1"}');\nprocess.exit(${exit});\n`);
    chmodSync(stub, 0o755);
    const r = spawnSync(process.execPath, [cmd.pathname, join(d, 'pkg'), join(d, 'report.json')], { encoding: 'utf8', env: { ...process.env, KAAL_CONTROLS_BIN: stub } });
    let called: { argv: string[]; rule: { kind: string; planned: string[] } } | null = null;
    try { called = JSON.parse(readFileSync(join(d, 'called.json'), 'utf8')); } catch { /* not called */ }
    return { r, called };
  } finally { rmSync(d, { recursive: true, force: true }); }
}

test('GAP1: Engineering assembles the rule, calls check debt and returns CONTROLS exit code unchanged', () => {
  for (const code of [0, 1, 2, 3]) {
    const { r, called } = run(code);
    assert.ok(called, 'check debt is called');
    assert.deepEqual(called.argv.slice(0, 2), ['check', 'debt']);
    assert.equal((called.rule as { schema?: string }).schema, 'kaal-controls/debt@1');
    assert.equal(called.rule.kind, 'planned');
    assert.ok(['plan', 'do'].includes((called.rule as { phase?: string }).phase ?? ''), 'phase is plan or do');
    assert.deepEqual(called.rule.planned, ['case-gap'], 'the assembled list is what CONTROLS receives');
    assert.equal(r.status, code, `exit ${code} is passed through, not remapped`);
    assert.match(r.stdout, /kaal-shares\/result@1/, 'the result is CONTROLS\' own, not rewritten');
  }
});
