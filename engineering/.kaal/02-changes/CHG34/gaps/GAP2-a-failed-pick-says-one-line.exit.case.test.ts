/*---
id: TC616
guid: 12a1dde6-0c2d-4876-91b5-39c9d591b93d
verifies: [8b56fe52-4ab8-4eba-9f6a-643f4f664c2f]
---*/
// Change Case of CHG34: it dies with the Change. It runs the real Pick step of kaal-releases.yml; PACKAGES is stubbed at the place packages-tool.sh reaches it.
import assert from 'node:assert/strict';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = new URL('../../../../13-source/github/workflows/', import.meta.url);
const lines = readFileSync(new URL('kaal-releases.yml', dir), 'utf8').split('\n');
const at = lines.findIndex((l) => /^\s+id: pack\s*$/.test(l));
const from = lines.findIndex((l, i) => i > at && /^\s+run: \|\s*$/.test(l));
const step: string[] = [];
for (let i = from + 1; i < lines.length && (lines[i].trim() === '' || lines[i].startsWith('          ')); i++) step.push(lines[i].slice(10));

const run = (pickExit: number, verdict: string) => {
  const root = mkdtempSync(join(tmpdir(), 'chg34-x-'));
  const wf = join(root, '.github/scripts'); mkdirSync(wf, { recursive: true }); mkdirSync(join(root, 'bin')); mkdirSync(join(root, 'tmp')); mkdirSync(join(root, 'packages/kaal-releases'), { recursive: true });
  if (existsSync(new URL('../scripts/pick-line.sh', dir))) copyFileSync(new URL('../scripts/pick-line.sh', dir).pathname, join(wf, 'pick-line.sh'));
  writeFileSync(join(wf, 'packages-tool.sh'), `#!/usr/bin/env bash\necho "$1" >> "$LOG"\ncase "$1" in pick) echo '{"verdict":"${verdict}","findings":[],"handoff":"x"}'; exit ${pickExit};; *) exit 1;; esac\n`);
  writeFileSync(join(root, 'bin/npm'), '#!/bin/sh\nexit 0\n'); chmodSync(join(root, 'bin/npm'), 0o755);
  const r = spawnSync('bash', ['-e', '-c', step.join('\n')], { cwd: root, encoding: 'utf8', env: { ...process.env, PATH: `${join(root, 'bin')}:${process.env.PATH}`, RUNNER_TEMP: join(root, 'tmp'), LOG: join(root, 'log'), GITHUB_OUTPUT: join(root, 'out'), GITHUB_STEP_SUMMARY: join(root, 'sum'), GITHUB_SHA_HEAD: 'x' } });
  const log = existsSync(join(root, 'log')) ? readFileSync(join(root, 'log'), 'utf8').trim().split('\n') : [];
  return { status: r.status, log, out: r.stdout + r.stderr };
};

test('GAP2: Pack is not reached when Pick exits unsuccessfully although its result says ready-to-pack', () => {
  const r = run(1, 'ready-to-pack');
  assert.notEqual(r.status, 0);
  assert.deepEqual(r.log, ['pick']);
  assert.match(r.out, /UNKNOWN/);
});

test('GAP2: Pack is not reached when Pick exits successfully but its result says needs-fix', () => {
  const r = run(0, 'needs-fix');
  assert.notEqual(r.status, 0);
  assert.deepEqual(r.log, ['pick']);
});

test('GAP2: Pack is reached when Pick exits successfully and says ready-to-pack', () => {
  const r = run(0, 'ready-to-pack');
  assert.deepEqual(r.log, ['pick', 'pack']);
});
