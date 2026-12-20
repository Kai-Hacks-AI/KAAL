/*---
id: TC618
guid: 5305f9cc-b417-4100-b54f-022625b8d430
verifies: [9081cd54-d825-4278-ba2e-86c1dadd73d7]
---*/
// Block Test Case of CHG39: it dies with the Change. GREEN means the DO may start.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const wf = repo + 'engineering/13-source/github/workflows/';
const read = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
// The jobs of a workflow source: id, name and needs, read from the text (no matrix names are accepted anywhere).
const jobs = (src: string) => {
  const out: Record<string, { name: string; needs: string[] }> = {};
  const lines = src.split('\n'); const at = lines.findIndex((l) => /^jobs:\s*$/.test(l)); if (at < 0) return out;
  let id = '';
  for (const l of lines.slice(at + 1)) {
    const j = l.match(/^  ([a-z][a-z0-9-]*):\s*$/); if (j) { id = j[1]; out[id] = { name: '', needs: [] }; continue; }
    if (!id) continue;
    const n = l.match(/^    name: (.*)$/); if (n) out[id].name = n[1].trim();
    const s = l.match(/^    needs: (.*)$/); if (s) out[id].needs = s[1].replace(/[\[\]]/g, '').split(',').map((x) => x.trim()).filter(Boolean);
  }
  return out;
};

test('BLK1: the KAAL Engineering workflow of CHG22 is on main, not only in this checkout', () => {
  const run = (...a: string[]) => spawnSync('git', a, { cwd: repo, encoding: 'utf8' });
  if (run('rev-parse', '--verify', '--quiet', 'origin/main').status !== 0) assert.fail('UNKNOWN: origin/main is not available here, so the file cannot be shown to be on main');
  // The source moved with CHG46: main holds it at its old home until the promotion of CHG46 and at the new home after it.
  const onMain = ['engineering/.kaal/wiring/workflows/kaal-engineering.yml', 'engineering/13-source/github/workflows/kaal-engineering.yml'].some((p) => run('cat-file', '-e', 'origin/main:' + p).status === 0);
  assert.equal(onMain, true, 'kaal-engineering.yml is on origin/main');
});
