/*---
id: TC620
guid: 2f760742-fdeb-4a87-b206-a7bfaaaacbfc
verifies: [ee5b231f-f1f4-4bc7-ab79-70dc9fd95115]
---*/
// Change Test Case of CHG39: it dies with the Change. impact.sh runs for real on this checkout as main; the workflow source is read.
import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

// The confs as the WIRE leaves them on main: the `.github` conf is installed from its source, so the Case places it in a temporary main (fake the environment, not the behaviour: impact.sh runs for real).
const main = (() => {
  const dir = mkdtempSync(join(tmpdir(), 'chg39-'));
  for (const [from, to] of [['engineering/.kaal/config/engineering.conf', 'engineering/.kaal/config/engineering.conf'], ['engineering/13-source/github/config/engineering.github.conf', '.github/.kaal/config/engineering.conf']]) {
    if (existsSync(repo + from)) { mkdirSync(join(dir, to, '..'), { recursive: true }); copyFileSync(repo + from, join(dir, to)); }
  }
  return dir;
})();
const impact = (...paths: string[]) => {
  const r = spawnSync('bash', [wf + '../scripts/impact.sh', '--main', main, '--capability', 'engineering', ...paths], { encoding: 'utf8' });
  return { status: r.status, json: r.stdout ? JSON.parse(r.stdout) : null };
};

test('GAP2: a change under engineering/ or .github/ has impact, a change in a package has none', () => {
  assert.equal(impact('engineering/13-source/github/workflows/standard.md').json?.impact, true);
  assert.equal(impact('.github/workflows/github.yml').json?.impact, true);
  assert.equal(impact('packages/kaal-hosts/13-source/x.ts').json?.impact, false);
});

test('GAP2: the Engineering workflow has the rows of the shape with fixed names and the gate under change engineering (CHG69)', () => {
  const j = jobs(read(wf + 'kaal-engineering.yml'));
  const byName = (n: string) => Object.entries(j).find(([, v]) => v.name === n);
  for (const n of ['plan engineering', 'change engineering', 'observe engineering', 'open engineering plans', 'open engineering releases', 'open engineering changes', 'prepare engineering', 'observe engineering standard', 'observe engineering workflows', 'verify engineering change']) assert.ok(byName(n), n + ' exists');
  assert.equal(Object.values(j).filter((v) => /\$\{\{/.test(v.name)).length, 0, 'no row takes its name from an expression');
  assert.ok(!Object.values(j).some((v) => /^check (code|dependencies)/.test(v.name)), 'the GitHub-validated checks are not here');
  const id = byName('change engineering')![0], prep = byName('prepare engineering')!;
  assert.ok(prep[1].needs.includes(id), 'prepare waits for the change decision');
  assert.ok(byName('verify engineering change')![1].needs.includes(prep[0]), 'verify change waits for prepare');
  assert.ok(byName('observe engineering standard')![1].needs.includes(byName('observe engineering')![0]), 'the observe rows wait for their root and not for the change decision');
});
