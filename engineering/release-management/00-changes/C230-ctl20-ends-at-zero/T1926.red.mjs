// Case release/T1926 tests: release/C230. verify Triggers is plain after the retirement: no baseline on the base and a history ending at 0 mean any use fails. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1926';
export const tests = ['release/C230'];
export const title = 'verify Triggers fails any use of pull_request_target when CTL20 has retired, and stays UNKNOWN when its history is unreadable';
export async function run() {
  const { judge } = await import(pathToFileURL(`${repo}/engineering/release-management/05-src/triggers/verify-triggers.mjs`).href);
  const H = 'engineering/release-management/04-controls/CTL20-gate-verify-triggers/history.jsonl';
  const hist = '{"at":"2026-11-25T12:48Z","change":"release/C134","from":null,"to":1,"removed":[]}\n{"at":"2026-12-01T06:27Z","change":"release/C229","from":1,"to":0,"removed":["x"]}\n';
  const ok = { '.github/workflows/a.yml': 'on:\n  pull_request:\n', [H]: hist };
  const use = { ...ok, '.github/workflows/b.yml': 'on:\n  pull_request_target:\n' };
  assert.equal(judge({ base: ok, head: ok }).verdict, 'PASS', 'a head with no use must pass');
  assert.equal(judge({ base: ok, head: use }).verdict, 'FAIL', 'any use must fail with no allowance');
  assert.equal(judge({ base: { ...ok, [H]: 'not json' }, head: ok }).verdict, 'UNKNOWN', 'an unreadable history is UNKNOWN');
}
