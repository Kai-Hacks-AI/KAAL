/*---
id: TC24
guid: bbb0cb45-51d7-4724-852d-845e4e733429
verifies: [75a69069-5992-42b9-9252-cb7db964a9f7]
---*/
// Change Case of CHG10: it dies with the Change. It runs the assemble command on a fixture package and reads exit code and output only.
// The command: node assemble-debt.mjs <package-dir>; it prints {"schema":"kaal-controls/debt@1","kind":"planned","phase":"plan"|"do","planned":[guid]}; phase is do when an open Change holds do.md.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cmd = new URL('../../../ci/assemble-debt.mjs', import.meta.url);
const fm = (id: string, guid: string, extra = '') => `---\nid: ${id}\nguid: ${guid}\n${extra}---\n`;
const kase = (guid: string, verifies: string[]) => `/*---\nid: TC${guid}\nguid: ${guid}\nverifies: [${verifies.join(', ')}]\n---*/\n`;

test('GAP2: the planned list holds the Cases that verify a gap, a block or a target a gap names, and no others', () => {
  const d = mkdtempSync(join(tmpdir(), 'kaal-assemble-'));
  try {
    const ch = join(d, '02-changes/CHG1');
    mkdirSync(join(ch, 'gaps'), { recursive: true }); mkdirSync(join(ch, 'blocks'), { recursive: true }); mkdirSync(join(d, '11-requirements'), { recursive: true });
    writeFileSync(join(ch, 'gaps/GAP1-x.md'), fm('GAP1', 'gap-1', 'targets: [target-1]\n'));
    writeFileSync(join(ch, 'blocks/BLK1-x.md'), fm('BLK1', 'blk-1'));
    writeFileSync(join(ch, 'gaps/GAP1-x.case.test.ts'), kase('case-gap', ['gap-1']));
    writeFileSync(join(ch, 'blocks/BLK1-x.case.test.ts'), kase('case-blk', ['blk-1']));
    writeFileSync(join(d, '11-requirements/REQ1.case.test.ts'), kase('case-target', ['target-1']));
    writeFileSync(join(d, '11-requirements/REQ2.case.test.ts'), kase('case-regression', ['target-2']));
    const r = spawnSync(process.execPath, [cmd.pathname, d], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(JSON.parse(r.stdout).schema, 'kaal-controls/debt@1');
    assert.equal(JSON.parse(r.stdout).kind, 'planned');
    assert.equal(JSON.parse(r.stdout).phase, 'plan', 'no do.md: plan');
    writeFileSync(join(ch, 'do.md'), 'DO started\n');
    assert.equal(JSON.parse(spawnSync(process.execPath, [cmd.pathname, d], { encoding: 'utf8' }).stdout).phase, 'do', 'do.md present: do');
    assert.deepEqual(JSON.parse(r.stdout).planned.sort(), ['case-blk', 'case-gap', 'case-target']);
    const none = mkdtempSync(join(tmpdir(), 'kaal-assemble-none-'));
    try {
      writeFileSync(join(none, 'REQ.case.test.ts'), kase('case-regression', ['target-2']));
      const e = spawnSync(process.execPath, [cmd.pathname, none], { encoding: 'utf8' });
      assert.equal(e.status, 0, e.stderr);
      assert.deepEqual(JSON.parse(e.stdout).planned, [], 'no open Change: no debt');
    } finally { rmSync(none, { recursive: true, force: true }); }
  } finally { rmSync(d, { recursive: true, force: true }); }
});
