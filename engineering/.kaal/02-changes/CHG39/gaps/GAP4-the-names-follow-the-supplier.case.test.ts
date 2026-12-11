/*---
id: TC622
guid: 8590ed01-647e-4ea9-b5a8-a4b94731e67a
verifies: [f9a537e6-1631-4b09-b157-806bd8391043]
---*/
// Change Test Case of CHG39: it dies with the Change. It reads the workflow sources.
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

test('GAP4: a workflow is named after who supplies its judgement', () => {
  const files = readdirSync(wf).filter((f) => /\.yml$/.test(f) && !/^github-/.test(f));
  assert.ok(files.some((f) => /^github\.yml$/.test(f)), 'a GitHub workflow exists');
  for (const f of files) {
    const name = read(wf + f).match(/^name: (.*)$/m)?.[1] ?? '';
    if (/^github/.test(f)) assert.match(name, /^GitHub( [A-Z][A-Za-z ]*)?$/, f + ': named GitHub or GitHub <product>');
    else if (/^kaal-/.test(f)) assert.match(name, /^KAAL /, f + ': named KAAL <name>');
  }
});

test('GAP4: the prototype row is fixed, never required and never waited for', () => {
  const j = jobs(read(wf + 'kaal-engineering.yml'));
  const proto = Object.entries(j).find(([, v]) => v.name === 'proto engineering');
  assert.ok(proto, 'proto engineering exists');
  assert.ok(!Object.values(j).some((v) => v.needs.includes(proto![0])), 'no row waits for it');
});

test('GAP4: every reporting row states its result for a person and an agent from one value', () => {
  const src = read(wf + 'kaal-engineering.yml');
  for (const row of ['open engineering releases', 'open engineering changes', 'open engineering workflows', 'proto engineering', 'active engineering change']) {
    const at = src.indexOf('name: ' + row);
    assert.ok(at >= 0, row + ' exists');
    const rest = src.slice(at + 1);
    const next = rest.search(/\n  [a-z][a-z0-9-]*:\n/);
    const job = src.slice(at, next < 0 ? undefined : at + 1 + next);
    assert.match(job, /outputs:\s*\n\s*result: \$\{\{ steps\.\w+\.outputs\.result \}\}/, row + ': a JSON result output for an agent');
    assert.match(job, /GITHUB_STEP_SUMMARY/, row + ': a summary for a person');
    assert.match(job, /result=\$\(/, row + ': the result is one value');
  }
});

test('GAP4: the summary of a reporting row is rendered from its result, which carries every detail the summary shows', () => {
  const src = read(wf + 'kaal-engineering.yml');
  const jobOf = (row: string) => { const at = src.indexOf('name: ' + row); const rest = src.slice(at + 1); const next = rest.search(/\n  [a-z][a-z0-9-]*:\n/); return src.slice(at, next < 0 ? undefined : at + 1 + next); };
  for (const [row, detail] of [['open engineering workflows', /workflows: \[|"workflows"|workflows:/], ['active engineering change', /changes: \[/]] as const) {
    const job = jobOf(row);
    assert.match(job, detail, row + ': the result carries the detail list its summary shows');
    const summary = job.slice(job.indexOf('GITHUB_STEP_SUMMARY') - 600, job.indexOf('GITHUB_STEP_SUMMARY'));
    assert.match(summary, /echo "\$result" \| jq/, row + ': the summary is rendered from the result value');
  }
});
