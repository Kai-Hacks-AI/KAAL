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
  // Every line, in order, is judged as the step it was: the first as the adoption, each later one as progress, on the baseline and history as they stood then.
  // The baseline before a line is the one after it with the names the line removed put back, so no line is skipped and the whole life is told, not only the first line.
  let after = JSON.parse(baseline);
  const stood = [];
  for (let k = lines.length - 1; k >= 0; k--) { stood[k] = after; after = [...after, ...lines[k].removed]; }
  const root = 'engineering/release-management/00-changes';
  for (let k = 0; k < lines.length; k++) {
    const [capability, change] = lines[k].change.split('/');
    const at = Date.parse(lines[k].at);
    const window = { from: new Date(at - 864e5).toISOString(), to: new Date(at + 864e5).toISOString() };
    const text = (l) => (l.length ? `${l.map((x) => JSON.stringify(x)).join('\n')}\n` : '');
    const head = { baseline: JSON.stringify(stood[k]), history: text(lines.slice(0, k + 1)) };
    const base = k === 0 ? { baseline: null, history: null } : { baseline: JSON.stringify(stood[k - 1]), history: text(lines.slice(0, k)) };
    const r = ratchetStep({ base, head, paths: [`${root}/${change}-x/change.md`], root, capability, exists: () => true, window });
    assert.equal(r.verdict, 'PASS', `line ${k + 1} (${lines[k].change}) is not a sound step: ${r.reason ?? ''}`);
    assert.equal(r.step, k === 0 ? 'adoption' : 'progress', `line ${k + 1} is judged as the wrong step`);
  }
}
