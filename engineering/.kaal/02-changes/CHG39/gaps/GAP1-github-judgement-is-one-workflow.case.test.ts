/*---
id: TC619
guid: 656589e4-b995-4711-8883-5e4b45f7fc09
verifies: [3928fb06-38b8-4314-ae59-8d2bd93754da]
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

test('GAP1: the GitHub workflow has three fixed-name jobs that call reusable workflows', () => {
  const src = read(wf + 'github.yml');
  assert.match(src, /^name: GitHub\s*$/m, 'the workflow is named GitHub');
  assert.doesNotMatch(src, /matrix/, 'no matrix, no matrix names');
  const j = Object.values(jobs(src)).map((x) => x.name).sort();
  assert.deepEqual(j, ['check code (Actions)', 'check code (JS/TS)', 'check dependencies']);
  assert.equal((src.match(/uses: \.\/\.github\/workflows\/github-codeql\.yml/g) ?? []).length, 2, 'CodeQL is called once per language');
  assert.equal((src.match(/uses: \.\/\.github\/workflows\/github-dependency-review\.yml/g) ?? []).length, 1);
});

test('GAP1: the reusable workflows are called only', () => {
  for (const f of ['github-codeql.yml', 'github-dependency-review.yml']) {
    const src = read(wf + f);
    assert.match(src, /workflow_call:/, f + ' is a reusable workflow');
    assert.doesNotMatch(src, /^  (pull_request|push|schedule|merge_group):/m, f + ' has no trigger of its own');
  }
});
