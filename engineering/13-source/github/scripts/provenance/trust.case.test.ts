// Durable Case of Engineering's provenance verifier (engineering/CHG43 GAP2): the pinned trust material was acquired through TUF as its
// acquisition evidence states, and a refresh carries the history of the material approved before it. It is offline and independent of
// today's date, so expiry never turns it red.
// The verifier folder is copied to a temporary folder, where the acquisition tool (tuf-js, the TUF reference client) and Foundation are installed
// from their lockfiles. The approved material is the trust folder on main: from a checkout of main at main-checkout/ when there is one, else
// from the git branch main or origin/main. If none of them can be read, the Case fails: an anchor it cannot read is not a PASS.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const repo = fileURLToPath(new URL('../../../../../', import.meta.url));
const trustPath = relative(repo, join(here, 'trust')).split('\\').join('/');

// The trust folder as main has it, or null when main has none (the first acquisition).
function approvedOnMain(): string | null {
  const checkout = join(repo, 'main-checkout', trustPath);
  if (existsSync(join(repo, 'main-checkout', '.git'))) return existsSync(checkout) ? checkout : null;
  const git = (...a: string[]) => spawnSync('git', ['-C', repo, ...a], { encoding: 'utf8' });
  const ref = ['main', 'origin/main'].find((r) => git('rev-parse', '--verify', '--quiet', `${r}^{commit}`).status === 0);
  assert.ok(ref, 'the approved trust material on main can be read (main-checkout/, main or origin/main)');
  if (git('cat-file', '-e', `${ref}:${trustPath}/manifest.json`).status !== 0) return null;
  const out = mkdtempSync(join(tmpdir(), 'approved-'));
  const archive = spawnSync('sh', ['-c', `git -C "${repo}" archive "${ref}" "${trustPath}" | tar -x -C "${out}"`], { encoding: 'utf8' });
  assert.equal(archive.status, 0, archive.stderr);
  return join(out, trustPath);
}

test('the pinned trust material is the material TUF signed, acquired as its evidence states, with the history of the approved material', async () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'provenance-')), 'provenance');
  mkdirSync(dir, { recursive: true });
  cpSync(here, dir, { recursive: true, filter: (s) => !s.includes('node_modules') });
  const r = spawnSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', dir], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const tool = spawnSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', join(dir, 'acquisition-tool')], { encoding: 'utf8' });
  assert.equal(tool.status, 0, tool.stderr);
  const { checkAcquisition } = await import(pathToFileURL(join(dir, 'trust-check.mjs')).href);
  assert.deepEqual(await checkAcquisition(join(dir, 'trust'), { approved: approvedOnMain() }), { outcome: 'PASS', findings: [] });
});
