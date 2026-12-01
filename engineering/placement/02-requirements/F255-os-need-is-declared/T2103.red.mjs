// Case engineering/T2103 tests: engineering/F255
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
export const id = 'engineering/T2103';
export const tests = ['engineering/F255'];
export const title = 'two declarations in one Hosting test file fail, since each file has exactly one platform set';
export async function run() {
  const r = await verdict({ 'package-check/a.test.mjs': ok + ok.replace('in-memory', 'text-scan') });
  assert.equal(r.verdict, 'FAIL');
  assert.equal(r.found.invalid[0].file, `${TESTS}/package-check/a.test.mjs`);
}
