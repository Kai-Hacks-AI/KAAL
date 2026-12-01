// Case engineering/T2100 tests: engineering/F255
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const load = async () => import(pathToFileURL(join(repo, 'engineering/placement/os-need/discover.mjs')).href);
const TESTS = 'packages/kaal-hosting/04-test';
const ok = '// os-need: platforms=linux,macos,windows; classification=in-memory; confidence=estimated\n';
const tree = (files) => { const d = mkdtempSync(join(tmpdir(), 't-os-')); for (const [f, text] of Object.entries(files)) { const p = join(d, TESTS, f); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); } return d; };
const verdict = async (files) => { const { discoverOsNeed, judgeOsNeed } = await load(); const d = tree(files); try { const found = discoverOsNeed(d); return { ...judgeOsNeed(found), found }; } finally { rmSync(d, { recursive: true, force: true }); } };
export const id = 'engineering/T2100';
export const tests = ['engineering/F255'];
export const title = 'a Hosting test file that declares its own platform set is accepted wherever it is, with no record to update';
export async function run() {
  const r = await verdict({ 'package-check/a.test.mjs': ok + '// body\n', 'engineering-check/plan/b.test.mjs': ok.replace('in-memory', 'host-boundary') + '// body\n', 'x/readme.md': 'not a test' });
  assert.equal(r.verdict, 'PASS');
  assert.deepEqual(r.found.entries.map((e) => e.file), [`${TESTS}/engineering-check/plan/b.test.mjs`, `${TESTS}/package-check/a.test.mjs`]);
  assert.deepEqual(r.found.entries[1].platforms, ['linux', 'macos', 'windows']);
  assert.equal(r.found.entries[0].classification, 'host-boundary');
}
