/*---
id: TC621
guid: b2049ceb-264c-4d72-9661-ca6246173256
verifies: [384cdac8-cf76-4e15-a3b1-017625076636]
---*/
// Change Case of CHG39: it dies with the Change. The after-state declares the ruleset parameters in the shape of the rules API.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const wf = repo + 'engineering/.kaal/wiring/workflows/';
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

test('GAP3: the CodeQL contexts are not required, prepare hosts is, and code scanning is required by its own rule', () => {
  const f = repo + 'engineering/.kaal/config/rulesets/code-scanning.json';
  assert.ok(existsSync(f), 'the declared after-state exists');
  const s = JSON.parse(read(f));
  const contexts: string[] = s.required_status_checks.map((c: { context: string }) => c.context);
  assert.ok(!contexts.some((c) => /^CodeQL/.test(c)), 'no CodeQL context is required');
  assert.ok(contexts.includes('prepare hosts'), 'prepare hosts stays required');
  assert.deepEqual(s.code_scanning_tools, [{ tool: 'CodeQL', alerts_threshold: 'errors', security_alerts_threshold: 'high_or_higher' }]);
});
