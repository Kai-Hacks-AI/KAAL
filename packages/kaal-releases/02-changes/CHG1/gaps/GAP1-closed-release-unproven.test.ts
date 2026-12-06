/*---
id: TC1
guid: 2bf75c31-6d55-44f5-a950-e5e15e6c41a0
verifies: [f7a4e217-ff2e-440c-b58e-6a1f17778581]
---*/
// Change Case of CHG1: it tests the delta and dies with the Change. It uses the public command only and imports nothing outside node:*.
// While the command is not delivered the gap is open, and the Case is skipped (UNKNOWN), never GREEN; the engineering gate stays green until the DO.
const missing = !existsSync(join(import.meta.dirname, '..', '..', '..', 'dist', 'kaal-releases.js'));
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'kaal-releases.js');
const GREEN_BLOCK = 'aaaaaaaa-0000-4000-8000-000000000001';
const OTHER_BLOCK = 'aaaaaaaa-0000-4000-8000-000000000002';
const CASE_1 = 'bbbbbbbb-0000-4000-8000-000000000001';
const CASE_2 = 'bbbbbbbb-0000-4000-8000-000000000002';

/** A fixture release PLAN: one block file and one Case per given block. */
function plan(blocks: [string, string][]): string {
  const dir = mkdtempSync(join(tmpdir(), 'rel-'));
  mkdirSync(join(dir, 'blocks'));
  for (const [i, [block, kase]] of blocks.entries()) {
    writeFileSync(join(dir, 'blocks', `BLK${i + 1}.md`), `---\nid: BLK${i + 1}\nguid: ${block}\n---\n# need\n`);
    writeFileSync(join(dir, 'blocks', `BLK${i + 1}.test.ts`), `/*---\nid: TC${i + 1}\nguid: ${kase}\nverifies: [${block}]\n---*/\n`);
  }
  return dir;
}
function verdict(dir: string, cases: Record<string, string>) {
  const report = join(dir, 'report.json');
  writeFileSync(report, JSON.stringify({ schema: 'kaal-tests/observer@1', cases, complete: true }));
  return spawnSync('node', [cli, 'verdict', dir, report], { encoding: 'utf8' });
}

test('TC1: only GREEN blocks close a Release; UNKNOWN and no blocks leave it open', { skip: missing ? 'UNKNOWN: dist/kaal-releases.js does not exist (GAP1 open)' : false }, () => {
  const both: [string, string][] = [[GREEN_BLOCK, CASE_1], [OTHER_BLOCK, CASE_2]];
  const closed = verdict(plan(both), { [CASE_1]: 'GREEN', [CASE_2]: 'GREEN' });
  assert.equal(closed.status, 0, closed.stderr);
  assert.equal(JSON.parse(closed.stdout).closed, true);
  const open = verdict(plan(both), { [CASE_1]: 'GREEN', [CASE_2]: 'UNKNOWN' });
  assert.equal(open.status, 2, open.stderr);
  assert.equal(JSON.parse(open.stdout).closed, false);
  const empty = verdict(plan([]), {});
  assert.equal(empty.status, 2, empty.stderr);
  assert.equal(JSON.parse(empty.stdout).closed, false);
});
