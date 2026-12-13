/*---
id: TC688
guid: 5a916a25-c5c4-4e8a-ac49-4c97617b19b3
verifies: [c499ad41-ee19-4465-a498-d12433a92d2b]
---*/
// Change Test Case of CHG63: it dies with the Change. The real marked blocks and jobs of the workflow source are read; the environment is faked, the behaviour is not.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const w = readFileSync(new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
const cut = (begin: string, end: string) => {
  const a = w.indexOf(begin), b = w.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `${begin} to ${end} is found in the workflow source`);
  return w.slice(w.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};
const sh = (script: string, env: Record<string, string>, cwd: string) => { const r = spawnSync('bash', ['-e', '-c', script], { cwd, encoding: 'utf8', env: { PATH: process.env.PATH ?? '', HOME: cwd, GITHUB_STEP_SUMMARY: join(cwd, 'summary.md'), ...env } }); return { status: r.status, out: r.stderr + r.stdout }; };

const job = (name: string) => { const a = w.indexOf(`\n  ${name}:\n`); assert.ok(a >= 0, `job ${name} exists`); const m = /\n  [a-z-]+:\n/.exec(w.slice(a + 1)); return w.slice(a, m ? a + 1 + m.index : undefined); };
test('the dispatch accepts the handoff mode next to stage and confirm', () => { assert.match(w, /options: \[stage, confirm, handoff\]/); });
test('the handoff job needs prepare-publishing, so no gate can be skipped', () => { assert.match(job('handoff-publishing'), /needs: prepare-publishing/); assert.match(job('handoff-publishing'), /if: .*mode == 'handoff'/); });
test('the handoff job releases the tarball as an artifact and nothing else leaves the run', () => { assert.match(job('handoff-publishing'), /actions\/upload-artifact@[0-9a-f]{40}/); assert.match(job('handoff-publishing'), /name: kaal-publishing-tarball/); });
test('the handoff job holds no registry credential and performs no registry operation', () => { const j = job('handoff-publishing'); assert.doesNotMatch(j, /id-token/); assert.doesNotMatch(j, /npm publish/); assert.doesNotMatch(j, /ship\b.*--registry/); });
test('stage-publishing still needs prepare-publishing and is not the handoff job', () => { assert.match(job('stage-publishing'), /needs: prepare-publishing/); assert.match(job('stage-publishing'), /mode == 'stage'/); });
