// Case engineering/T2045 tests: engineering/F254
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
export const id = 'engineering/T2045';
export const tests = ['engineering/F254'];
export const title = 'workflows that cannot be discovered reliably are UNKNOWN, never a pass';
export async function run() {
  const { discoverWorkflows } = await import(at('engineering/placement/census/discover.mjs'));
  const none = mkdtempSync(join(tmpdir(), 't-none-'));
  try { assert.ok(discoverWorkflows(none).unknown, 'no workflows folder is unknown'); } finally { rmSync(none, { recursive: true, force: true }); }
  const block = await judge({ ...BASE, 'c.yml': 'name: |\n  multi\non: push\n' });
  assert.equal(block.verdict, 'UNKNOWN', 'a name that is not plain text is unknown');
  const gone = await judge(BASE, ACCEPTED, null);
  assert.equal(gone.verdict, 'UNKNOWN', 'no accepted reference is unknown');
}
