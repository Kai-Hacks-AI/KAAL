// Case controls/T2209 tests: controls/F298
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const ctl = join(repo, 'packages/kaal-controls');
const p4 = join(ctl, '00-changes/C140-skill-ratchet/trial/p4');
const library = join(ctl, 'skills/kaal-controls/scripts/lib/judge-mode.mjs');
export const id = 'controls/T2209';
export const tests = ['controls/F298'];
export const title = 'the verifier of the practical application accepts the reference ratchet and rejects each mutant on the scenario it breaks';
const MUTANTS = { 'reinvented': 'library-use', 'always-pass': 'new-finding', 'new-finding-passes': 'new-finding', 'stale-allowance-passes': 'fix-without-shrinking', 'grown-baseline-passes': 'baseline-grown', 'missing-baseline-passes': 'baseline-missing', 'reads-baseline-from-change': 'baseline-grown' };
const build = (gate) => {
  const dir = mkdtempSync(join(tmpdir(), 'p4-case-'));
  cpSync(join(p4, 'task'), dir, { recursive: true });
  cpSync(gate, join(dir, 'gate.mjs'));
  const names = execFileSync('node', ['check.mjs'], { cwd: dir, encoding: 'utf8' }).split('\n').filter(Boolean).sort();
  writeFileSync(join(dir, 'baseline.json'), JSON.stringify(names, null, 2) + '\n');
  return { dir, names };
};
export async function run() {
  assert.ok(existsSync(join(p4, 'verify.mjs')), 'trial/p4/verify.mjs is absent');
  assert.ok(existsSync(join(p4, 'reference/gate.mjs')), 'trial/p4/reference/gate.mjs is absent');
  assert.ok(existsSync(join(p4, 'mutants')), 'trial/p4/mutants is absent');
  assert.ok(existsSync(library), 'the library judge is absent');
  const { verifyApplication } = await import(pathToFileURL(join(p4, 'verify.mjs')).href);
  const env = { LIBRARY: library };
  const ref = build(join(p4, 'reference/gate.mjs'));
  try {
    assert.equal(ref.names.length, 14, 'the task does not hold 14 findings');
    const r = verifyApplication({ dir: ref.dir, env });
    assert.equal(r.results.length, 8, 'the verifier does not run seven scenarios and the library-use check');
    assert.ok(r.applied, `the reference is rejected: ${JSON.stringify(r.results.filter((x) => !x.ok))}`);
  } finally { rmSync(ref.dir, { recursive: true, force: true }); }
  const files = readdirSync(join(p4, 'mutants')).filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, '')).sort();
  assert.deepEqual(files, Object.keys(MUTANTS).sort(), 'the mutants are not the seven named');
  for (const [m, scenario] of Object.entries(MUTANTS)) {
    const x = build(join(p4, 'mutants', `${m}.mjs`));
    try {
      const r = verifyApplication({ dir: x.dir, env });
      assert.equal(r.applied, false, `mutant ${m} is accepted`);
      assert.equal(r.results.find((y) => y.id === scenario)?.ok, false, `mutant ${m} is not rejected on ${scenario}`);
    } finally { rmSync(x.dir, { recursive: true, force: true }); }
  }
  const bare = mkdtempSync(join(tmpdir(), 'p4-case-'));
  try {
    cpSync(join(p4, 'task'), bare, { recursive: true });
    assert.equal(verifyApplication({ dir: bare, env }).applied, false, 'a task with no gate and no baseline is applied');
  } finally { rmSync(bare, { recursive: true, force: true }); }
}
