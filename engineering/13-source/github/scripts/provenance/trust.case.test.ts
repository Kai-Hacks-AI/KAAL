// Durable Case of Engineering's provenance verifier (engineering/CHG43 GAP2): the pinned trust material was acquired through TUF as its
// acquisition evidence states. Offline and independent of today's date, so a refresh is judged by CI and expiry never turns main red.
// The verifier folder is copied to a temporary folder, where the acquisition tool (tuf-js, the TUF reference client) and Foundation are installed from their lockfiles.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

test('the pinned trust material is the material TUF signed, acquired as its evidence states', async () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'provenance-')), 'provenance');
  cpSync(fileURLToPath(new URL('.', import.meta.url)), dir, { recursive: true, filter: (s) => !s.includes('node_modules') });
  const r = spawnSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', dir], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const tool = spawnSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', join(dir, 'acquisition-tool')], { encoding: 'utf8' });
  assert.equal(tool.status, 0, tool.stderr);
  const { checkAcquisition } = await import(pathToFileURL(join(dir, 'trust-check.mjs')).href);
  assert.deepEqual(await checkAcquisition(join(dir, 'trust')), { outcome: 'PASS', findings: [] });
});
