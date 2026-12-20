/*---
id: TC621
guid: b2049ceb-264c-4d72-9661-ca6246173256
verifies: [384cdac8-cf76-4e15-a3b1-017625076636]
---*/
// Change Test Case of CHG39: it dies with the Change. The after-state declares the ruleset parameters in the shape of the rules API.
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

test('GAP3: the replacement protection is witnessed before the CodeQL contexts are removed', () => {
  const f = repo + 'engineering/13-source/github/rulesets/code-scanning.json';
  assert.ok(existsSync(f), 'the declared states exist');
  const s = JSON.parse(read(f));
  const ctx = (state: { required_status_checks: { context: string }[] }) => state.required_status_checks.map((c) => c.context);
  const tool = [{ tool: 'CodeQL', alerts_threshold: 'errors', security_alerts_threshold: 'high_or_higher' }];
  const mid = ctx(s.intermediate);
  for (const c of ['CodeQL (actions)', 'CodeQL (javascript-typescript)', 'prepare hosts']) assert.ok(mid.includes(c), 'the intermediate state keeps ' + c);
  assert.ok(mid.some((c) => /^check code \(Actions\)/.test(c)) && mid.some((c) => /^check code \(JS\/TS\)/.test(c)), 'the intermediate state adds the new GitHub checks');
  assert.deepEqual(s.intermediate.code_scanning_tools, tool);
  if (s.final) {
    assert.ok(s.witness?.pull_request && s.witness?.blocked === true, 'a final state needs a witness: a test pull request that was blocked');
    assert.ok(!ctx(s.final).some((c) => /^CodeQL/.test(c)), 'the final state has no CodeQL context');
    assert.ok(ctx(s.final).includes('prepare hosts'));
    assert.deepEqual(s.final.code_scanning_tools, tool);
  }
});
