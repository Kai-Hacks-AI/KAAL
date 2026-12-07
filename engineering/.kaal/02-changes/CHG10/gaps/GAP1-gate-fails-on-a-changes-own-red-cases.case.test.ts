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
type Call = { argv: string[]; rule: { schema: string; kind: string; phase: string; planned: string[] }; report: { cases: Record<string, string> } };

function run(exits: Record<string, number>) {
  const d = mkdtempSync(join(tmpdir(), 'kaal-debt-'));
  try {
    for (const [id, phase] of [['CHG1', 'plan'], ['CHG2', 'do']]) {
      const ch = join(d, 'pkg/02-changes', id, 'gaps');
      mkdirSync(ch, { recursive: true });
      writeFileSync(join(d, 'pkg/02-changes', id, 'plan.md'), `---\nid: ${id}\nguid: ${id}-guid\nstrategy: normal\nphase: ${phase}\n---\n`);
      writeFileSync(join(ch, 'GAP1-x.md'), `---\nid: GAP1\nguid: gap-${id}\n---\n`);
      writeFileSync(join(ch, 'GAP1-x.case.test.ts'), `/*---\nid: TC1\nguid: case-${id}\nverifies: [gap-${id}]\n---*/\n`);
    }
    writeFileSync(join(d, 'report.json'), JSON.stringify({ schema: 'kaal-tests/observer@1', cases: { 'case-CHG1': 'RED', 'case-CHG2': 'GREEN', other: 'GREEN' }, execution: { 'case-CHG1': 'succeeded', 'case-CHG2': 'succeeded', other: 'succeeded' }, complete: true }));
    const stub = join(d, 'controls.mjs');
    const log = join(d, 'calls.jsonl');
    writeFileSync(stub, `#!/usr/bin/env node\nimport { appendFileSync, readFileSync } from 'node:fs';\nconst rule = JSON.parse(readFileSync(process.argv[4], 'utf8'));\nappendFileSync(${JSON.stringify(log)}, JSON.stringify({ argv: process.argv.slice(2), rule, report: JSON.parse(readFileSync(process.argv[5], 'utf8')) }) + '\\n');\nconsole.log('{"schema":"kaal-shares/result@1"}');\nprocess.exit(${JSON.stringify(exits)}[rule.planned[0] ?? 'rest'] ?? 0);\n`);
    chmodSync(stub, 0o755);
    const r = spawnSync(process.execPath, [cmd.pathname, join(d, 'pkg'), join(d, 'report.json')], { encoding: 'utf8', env: { ...process.env, KAAL_CONTROLS_BIN: stub } });
    let calls: Call[] = [];
    try { calls = readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l)); } catch { /* not called */ }
    return { r, calls };
  } finally { rmSync(d, { recursive: true, force: true }); }
}

test('GAP1: Engineering composes one check debt per open Change and one for the rest, each in its own phase', () => {
  const { r, calls } = run({});
  assert.equal(calls.length, 3, 'one call per open Change and one for the remainder');
  for (const c of calls) { assert.deepEqual(c.argv.slice(0, 2), ['check', 'debt']); assert.equal(c.rule.schema, 'kaal-controls/debt@1'); }
  const one = calls.find((c) => c.rule.planned.includes('case-CHG1'))!, two = calls.find((c) => c.rule.planned.includes('case-CHG2'))!, rest = calls.find((c) => c.rule.planned.length === 0)!;
  assert.equal(one.rule.phase, 'plan'); assert.equal(two.rule.phase, 'do', 'the phase is each Change\'s own');
  assert.deepEqual(Object.keys(one.report.cases), ['case-CHG1'], 'a Change is judged on the Cases it plans');
  assert.deepEqual(Object.keys(rest.report.cases).sort(), ['other'], 'the rest has no allowance');
  assert.equal(r.status, 0);
});

test('GAP1: the verdict follows the semantics of CONTROLS (an established FAIL is never masked), findings unchanged', () => {
  assert.equal(run({ 'case-CHG1': 1 }).r.status, 1);
  assert.equal(run({ 'case-CHG1': 1, 'case-CHG2': 2 }).r.status, 1, 'an established FAIL is not masked by an unrelated UNKNOWN');
  assert.equal(run({ 'case-CHG1': 1, rest: 3 }).r.status, 1, 'an established FAIL is not masked by an ERROR of another call');
  assert.equal(run({ 'case-CHG1': 2, rest: 3 }).r.status, 3, 'without a FAIL, ERROR is reported before UNKNOWN');
  assert.equal(run({ 'case-CHG1': 2 }).r.status, 2, 'UNKNOWN is never a pass');
  assert.match(run({ 'case-CHG1': 1 }).r.stdout, /kaal-shares\/result@1/, 'CONTROLS\' result is shown, not rewritten');
});
