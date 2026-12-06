/*---
id: TC1
guid: 2bf75c31-6d55-44f5-a950-e5e15e6c41a0
verifies: [f7a4e217-ff2e-440c-b58e-6a1f17778581]
---*/
// Change Case of CHG1: it tests the delta and dies with the Change. It uses the public command only and imports nothing outside node:*.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'kaal-releases.js');
const ids = (n: number) => \`aaaaaaaa-0000-4000-8000-\${String(n).padStart(12, '0')}\`;
const cid = (n: number) => \`bbbbbbbb-0000-4000-8000-\${String(n).padStart(12, '0')}\`;

/** A fixture Release Plan: gaps/ and blocks/ hold one element file and one Case per given number (1..n gaps, 101..m blocks). */
function plan(gaps: number[], blocks: number[]): string {
  const dir = mkdtempSync(join(tmpdir(), 'rel-'));
  for (const [kind, list] of [['gaps', gaps], ['blocks', blocks]] as const) {
    mkdirSync(join(dir, kind));
    for (const n of list) {
      writeFileSync(join(dir, kind, \`E\${n}.md\`), \`---\nid: E\${n}\nguid: \${ids(n)}\n---\n# element\n\`);
      writeFileSync(join(dir, kind, \`E\${n}.test.ts\`), \`/*---\nid: TC\${n}\nguid: \${cid(n)}\nverifies: [\${ids(n)}]\n---*/\n\`);
    }
  }
  return dir;
}
/** Run the verdict with the Observer's outcome per element number. */
function verdict(dir: string, outcomes: Record<number, string>) {
  const report = join(dir, 'report.json');
  const cases = Object.fromEntries(Object.entries(outcomes).map(([n, o]) => [cid(Number(n)), o]));
  writeFileSync(report, JSON.stringify({ schema: 'kaal-tests/observer@1', cases, complete: true }));
  return spawnSync('node', [cli, 'verdict', dir, report], { encoding: 'utf8' });
}
const ready = (r: ReturnType<typeof verdict>) => JSON.parse(r.stdout).ready;

test('TC1: a Release is ready only when its gaps are closed and its blocks satisfied; RED and UNKNOWN do not count, no blocks is valid', () => {
  const redBlock = verdict(plan([1], [101]), { 1: 'GREEN', 101: 'RED' });
  assert.equal(redBlock.status, 1, redBlock.stderr);
  assert.equal(ready(redBlock), false);
  assert.match(redBlock.stdout, new RegExp(ids(101)), 'the RED block is named');
  const redGap = verdict(plan([1], [101]), { 1: 'RED', 101: 'GREEN' });
  assert.equal(redGap.status, 1, redGap.stderr);
  assert.equal(ready(redGap), false);
  for (const o of [{ 1: 'UNKNOWN', 101: 'GREEN' }, { 1: 'GREEN', 101: 'UNKNOWN' }]) {
    const unknown = verdict(plan([1], [101]), o);
    assert.equal(unknown.status, 2, unknown.stderr);
    assert.equal(ready(unknown), false);
  }
  const all = verdict(plan([1], [101]), { 1: 'GREEN', 101: 'GREEN' });
  assert.equal(all.status, 0, all.stderr);
  assert.equal(ready(all), true);
  const noBlocks = verdict(plan([1], []), { 1: 'GREEN' });
  assert.equal(noBlocks.status, 0, 'no blocks is valid: ' + noBlocks.stderr);
  assert.equal(ready(noBlocks), true);
  const nothing = verdict(plan([], []), {});
  assert.equal(nothing.status, 2, nothing.stderr);
  assert.equal(ready(nothing), false);
});
