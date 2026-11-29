// Case release/T1823 tests: release/C209. The reader. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const load = (f) => import(pathToFileURL(join(repo, 'engineering/release-management/05-src/ruleset-drift', f)).href);
export const id = 'release/T1823';
export const tests = ['release/C209'];
export const title = 'the reader uses GET only, paginates, reads each detail, and records every failure as a problem';
export async function run() {
  const { readLive } = await load('read-live.mjs');
  const calls = [];
  const page1 = Array.from({ length: 100 }, (_, i) => ({ id: i + 1, name: `r${i + 1}` }));
  const fetchJson = async (url, { method = 'GET' } = {}) => {
    calls.push({ url, method });
    if (/\/rulesets\?/.test(url) && /page=1\b/.test(url)) return { ok: true, status: 200, body: page1 };
    if (/\/rulesets\?/.test(url) && /page=2\b/.test(url)) return { ok: true, status: 200, body: [{ id: 101, name: 'r101' }] };
    const id = Number(url.split('/').pop());
    if (id === 7) return { ok: false, status: 403, body: { message: 'forbidden' } };
    return { ok: true, status: 200, body: { id, name: `r${id}`, rules: [] } };
  };
  const out = await readLive({ fetchJson, repo: 'o/r' });
  assert.ok(calls.every((c) => c.method === 'GET'), 'a call is not GET');
  assert.equal(Object.keys(out.live).length, 100, 'every readable ruleset of both pages is read, the failed one is not');
  assert.ok(out.problems.some((p) => /r7|7/.test(p) && /403/.test(p)), 'the failed detail read is not a problem with its cause');
  const bad = await readLive({ fetchJson: async () => ({ ok: false, status: 500, body: {} }), repo: 'o/r' });
  assert.ok(bad.problems.length >= 1 && Object.keys(bad.live).length === 0, 'a failed list is not a problem');
  const odd = await readLive({ fetchJson: async () => ({ ok: true, status: 200, body: { not: 'a list' } }), repo: 'o/r' });
  assert.ok(odd.problems.length >= 1, 'a response of an unexpected shape is not a problem');
}
