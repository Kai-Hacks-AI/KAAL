// Case engineering/T2043 tests: engineering/F254
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const at = (p) => pathToFileURL(join(repo, p)).href;
const wf = (files) => { const d = mkdtempSync(join(tmpdir(), 't-wf-')); mkdirSync(join(d, '.github/workflows'), { recursive: true }); for (const [f, text] of Object.entries(files)) writeFileSync(join(d, '.github/workflows', f), text); return d; };
const w = (name) => `name: ${name}\non: push\n`;
const BASE = { 'a.yml': w('alpha'), 'b.yml': w('KAAL') };
const ACCEPTED = ['.github/workflows/b.yml:generic-name'];
const judge = async (files, baseline = ACCEPTED, previous = baseline) => {
  const { discoverWorkflows } = await import(at('engineering/placement/census/discover.mjs'));
  const { judgeRun } = await import(at('packages/kaal-controls/skills/kaal-controls/scripts/ratchet.mjs'));
  const d = wf(files);
  try { const found = discoverWorkflows(d); return found.unknown ? { verdict: 'UNKNOWN', found } : { ...judgeRun({ findings: found.findings, baseline, previous }), found }; } finally { rmSync(d, { recursive: true, force: true }); }
};
export const id = 'engineering/T2043';
export const tests = ['engineering/F254'];
export const title = 'a new missing, generic or duplicate workflow name is a new finding and the ratchet fails';
export async function run() {
  for (const [files, finding] of [
    [{ ...BASE, 'c.yml': 'on: push\n' }, '.github/workflows/c.yml:missing-name'],
    [{ ...BASE, 'c.yml': w('KAAL') }, '.github/workflows/c.yml:generic-name'],
    [{ ...BASE, 'c.yml': w('alpha') }, '.github/workflows/a.yml:duplicate-name'],
  ]) {
    const r = await judge(files);
    assert.equal(r.verdict, 'FAIL', finding);
    assert.ok(r.reasons.includes('new-finding'), finding);
    assert.ok(r.found.findings.includes(finding), finding);
  }
}
