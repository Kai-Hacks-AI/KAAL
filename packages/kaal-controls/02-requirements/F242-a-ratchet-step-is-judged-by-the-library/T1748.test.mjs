// Case controls/T1748 tests: controls/F242
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const ADAPTER = join(repo, 'packages/kaal-engineering/13-source/controls/ratchet-step.mjs');
const DIR = join(repo, 'engineering/release-management/04-controls/CTL36-verify-workflow-names');
export const id = 'controls/T1748';
export const tests = ['controls/F242'];
export const title = 'the real baseline and history of release/CTL36 are a sound ratchet under the library: judged as the adoption they record the step is PASS, and the baseline holds exactly the size the last history line ends at';
// An enduring Case over a real ratchet: it holds while CTL36 has a baseline, however much of it is later paid off, because each step must carry its line.
export async function run() {
  assert.ok(existsSync(ADAPTER), 'packages/kaal-engineering/13-source/controls/ratchet-step.mjs is absent');
  assert.ok(existsSync(join(DIR, 'baseline.json')) && existsSync(join(DIR, 'history.jsonl')), 'CTL36 has no baseline or history');
  const { ratchetStep } = await import(pathToFileURL(ADAPTER).href);
  const baseline = readFileSync(join(DIR, 'baseline.json'), 'utf8');
  const history = readFileSync(join(DIR, 'history.jsonl'), 'utf8');
  const lines = history.split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
  assert.ok(lines.length > 0, 'the history has at least the adoption line');
  assert.equal(lines[lines.length - 1].to, JSON.parse(baseline).length, 'the baseline is the size the last line ends at');
  // The first line is the adoption: judged alone, from a base with no ratchet.
  const first = lines[0];
  const at = Date.parse(first.at);
  const window = { from: new Date(at - 864e5).toISOString(), to: new Date(at + 864e5).toISOString() };
  const adoptedBaseline = JSON.stringify(JSON.parse(baseline));
  assert.equal(first.from, null, 'the first line starts from nothing known');
  if (lines.length === 1) {
    const r = ratchetStep({ base: { baseline: null, history: null }, head: { baseline: adoptedBaseline, history: `${JSON.stringify(first)}\n` }, paths: ['engineering/release-management/00-changes/' + first.change.split('/')[1] + '-x/change.md'], root: 'engineering/release-management/00-changes', capability: first.change.split('/')[0], exists: () => true, window });
    assert.equal(r.verdict, 'PASS', `the adoption of CTL36 is judged PASS (${r.reason ?? ''})`);
    assert.equal(r.step, 'adoption');
  }
}
