/*---
id: TC24
guid: bbb0cb45-51d7-4724-852d-845e4e733429
verifies: [75a69069-5992-42b9-9252-cb7db964a9f7]
---*/
// Change Case of CHG10: it dies with the Change. It runs the assemble command on a fixture package and reads exit code and output only.
// The command: node assemble-debt.mjs <package-dir>; it prints {"changes":[{change,strategy,phase,rule:{schema,kind,phase,planned}}]}, one entry per open Change.
// Strategy and phase come from the Change (stand-in for CHANGES' output: front matter of plan.md); they are never guessed from other files.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cmd = new URL('../../../ci/assemble-debt.mjs', import.meta.url);
const fm = (id: string, guid: string, extra = '') => `---\nid: ${id}\nguid: ${guid}\n${extra}---\n`;
const kase = (guid: string, verifies: string[]) => `/*---\nid: TC${guid}\nguid: ${guid}\nverifies: [${verifies.join(', ')}]\n---*/\n`;
type Entry = { change: string; strategy: string; phase: string; rule: { schema: string; kind: string; phase: string; planned: string[] } };

function change(d: string, id: string, extra: string, gapGuid: string, caseGuid: string, target?: string) {
  const ch = join(d, '02-changes', id);
  mkdirSync(join(ch, 'gaps'), { recursive: true });
  writeFileSync(join(ch, 'plan.md'), fm(id, `${id}-guid`, extra));
  writeFileSync(join(ch, 'gaps/GAP1-x.md'), fm('GAP1', gapGuid, target ? `targets: [${target}]\n` : ''));
  writeFileSync(join(ch, 'gaps/GAP1-x.case.test.ts'), kase(caseGuid, [gapGuid]));
}

test('GAP2: one rule per open Change from its own gaps, blocks and targets, phase and strategy from the Change', () => {
  const d = mkdtempSync(join(tmpdir(), 'kaal-assemble-'));
  try {
    change(d, 'CHG1', 'strategy: normal\nphase: plan\n', 'gap-1', 'case-gap-1', 'target-1');
    change(d, 'CHG2', 'strategy: normal\nphase: do\n', 'gap-2', 'case-gap-2');
    mkdirSync(join(d, '11-requirements'), { recursive: true });
    writeFileSync(join(d, '11-requirements/REQ1.case.test.ts'), kase('case-target', ['target-1']));
    writeFileSync(join(d, '11-requirements/REQ2.case.test.ts'), kase('case-regression', ['target-2']));
    const r = spawnSync(process.execPath, [cmd.pathname, d], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const by = new Map((JSON.parse(r.stdout).changes as Entry[]).map((e) => [e.change, e]));
    assert.equal(by.size, 2);
    const one = by.get('CHG1')!, two = by.get('CHG2')!;
    assert.deepEqual([one.rule.schema, one.rule.kind, one.rule.phase], ['kaal-controls/debt@1', 'planned', 'plan']);
    assert.deepEqual(one.rule.planned.sort(), ['case-gap-1', 'case-target']);
    assert.equal(two.rule.phase, 'do', 'a Change in DO does not put the other Change into DO');
    assert.deepEqual(two.rule.planned, ['case-gap-2']);
    const noPhase = mkdtempSync(join(tmpdir(), 'kaal-assemble-nophase-'));
    try {
      change(noPhase, 'CHG3', '', 'gap-3', 'case-gap-3');
      const u = spawnSync(process.execPath, [cmd.pathname, noPhase], { encoding: 'utf8' });
      assert.equal(u.status, 2, 'a Change without a strategy or phase is UNKNOWN, never guessed');
    } finally { rmSync(noPhase, { recursive: true, force: true }); }
    const none = mkdtempSync(join(tmpdir(), 'kaal-assemble-none-'));
    try {
      writeFileSync(join(none, 'REQ.case.test.ts'), kase('case-regression', ['target-2']));
      const e = spawnSync(process.execPath, [cmd.pathname, none], { encoding: 'utf8' });
      assert.equal(e.status, 0, e.stderr);
      assert.deepEqual(JSON.parse(e.stdout).changes, [], 'no open Change: no debt');
    } finally { rmSync(none, { recursive: true, force: true }); }
  } finally { rmSync(d, { recursive: true, force: true }); }
});
