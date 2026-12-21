/*---
id: TC778
guid: 63f606f7-1e1c-442b-afc8-32f099ee1dda
verifies: [fa2b66f2-79c6-43f2-82aa-d5db8ed8ff52]
---*/
// Change Test Case of CHG43 (amendment 1): it dies with the Change. One verifier, two consumers: PACKAGES' Confirm library entry receives
// Engineering's verifier through the composition entry, reached by the one place the workflows reach PACKAGES (packages-tool.sh, CHG29); CHG62's
// relation step hands the same module to HOSTS' observeProvenance. The PACKAGES module is a stand-in that records what it was given, so the
// property is tested (the very verifier is handed over, the result keeps the command contract), not PACKAGES. No other production file of the
// repository verifies: nothing outside the verifier folder, HOSTS' test fixtures and Change Cases imports a Sigstore library.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { SLSA, bundleOf, installed, repo, scriptsSource, workflowSource } from './provenance.fixture.ts';

// A stand-in for PACKAGES' ship module: the same two exports the entry uses (`run`, `confirm`), recording what Confirm received.
const standIn = `
export async function run(fn) { const o = await fn(); console.log(JSON.stringify({ schema: 'kaal-shares/result@1', outcome: o.outcome, detail: o.detail })); return o.outcome === 'PASS' ? 0 : o.outcome === 'FAIL' ? 1 : 2; }
export async function confirm(receipt, args, extra = {}) {
  const engineering = (await import(process.env.VERIFIER_URL)).provenanceVerifier;
  let used = 'not called';
  if (process.env.USE_VERIFIER) { try { await extra.verifier(JSON.parse(process.env.BUNDLE)); used = 'returned'; } catch (e) { used = 'threw: ' + e.message; } }
  return { outcome: process.env.FAKE_OUTCOME, detail: { receipt, args, verifier: typeof extra.verifier, same: extra.verifier === engineering, used } };
}
`;
const fakeRoot = () => {
  const root = mkdtempSync(join(tmpdir(), 'chg43-root-'));
  const dir = join(root, 'packages/kaal-packages/13-source/skills/kaal-packages/scripts');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'kaal-packages.ts'), '');
  writeFileSync(join(dir, 'ship.ts'), standIn);
  return { root, ship: join(dir, 'ship.ts') };
};
const parse = (stdout: string) => JSON.parse(stdout.trim().split('\n').pop()!);

for (const [outcome, code] of [['PASS', 0], ['FAIL', 1], ['UNKNOWN', 2]] as const) {
  test(`GAP4: through packages-tool.sh, Confirm receives Engineering's own verifier and the ${outcome} result keeps the command contract (exit ${code})`, () => {
    const { scripts, verifier } = installed();
    const { root } = fakeRoot();
    const r = spawnSync('bash', [join(scripts, 'packages-tool.sh'), 'confirm-with-verifier', 'staged/receipt.json', '--registry', 'https://registry.example', '--dist-tag', 'next'], { encoding: 'utf8', env: { ...process.env, KAAL_REPO_ROOT: root, FAKE_OUTCOME: outcome, VERIFIER_URL: pathToFileURL(join(verifier, 'verifier.mjs')).href } });
    assert.equal(r.status, code, r.stderr);
    const result = parse(r.stdout);
    assert.equal(result.outcome, outcome);
    assert.deepEqual([result.detail.verifier, result.detail.same], ['function', true], 'the very verifier of the verifier folder is handed over');
    assert.deepEqual([result.detail.receipt, result.detail.args], ['staged/receipt.json', ['--registry', 'https://registry.example', '--dist-tag', 'next']]);
  });
}

test('GAP4: a checkout that holds no PACKAGES ship module is UNKNOWN (exit 2), never a Confirm without a verifier', () => {
  const { scripts } = installed();
  const root = mkdtempSync(join(tmpdir(), 'chg43-empty-'));
  const r = spawnSync('bash', [join(scripts, 'packages-tool.sh'), 'confirm-with-verifier', 'r.json'], { encoding: 'utf8', env: { ...process.env, KAAL_REPO_ROOT: root } });
  assert.equal(r.status, 2, r.stderr); assert.match(r.stderr, /UNKNOWN/);
});

test('GAP4: without the installed dependencies the verifier still reaches Confirm, and using it throws (HOSTS: UNKNOWN), never verified', () => {
  const bare = join(mkdtempSync(join(tmpdir(), 'chg43-bare-')), 'scripts');
  cpSync(scriptsSource, bare, { recursive: true, filter: (s) => !s.includes('node_modules') });
  const { ship } = fakeRoot();
  const r = spawnSync(process.execPath, [join(bare, 'confirm-with-verifier.mjs'), ship, 'r.json'], { encoding: 'utf8', env: { ...process.env, FAKE_OUTCOME: 'UNKNOWN', USE_VERIFIER: '1', BUNDLE: JSON.stringify(bundleOf(SLSA)), VERIFIER_URL: pathToFileURL(join(bare, 'provenance/verifier.mjs')).href } });
  const result = parse(r.stdout);
  assert.equal(result.detail.same, true);
  assert.match(result.detail.used, /^threw: .*not installed/);
});

test('GAP4: the workflow composes both consumers with the one verifier', () => {
  const w = readFileSync(workflowSource, 'utf8');
  const job = w.slice(w.indexOf('  confirm-publishing:'));
  const install = job.indexOf('npm ci --ignore-scripts --prefix .github/scripts/provenance');
  const stagerun = job.indexOf('id: stagerun');
  assert.ok(install > 0 && install < stagerun, 'the verifier is installed before the provenance is observed');
  const observe = job.slice(stagerun, job.indexOf('id: relation'));
  assert.match(observe, /import \{ provenanceVerifier \} from '[^']*\.github\/scripts\/provenance\/verifier\.mjs'/);
  assert.match(observe, /observeProvenance\(\{[^}]*verifier: provenanceVerifier/);
  assert.doesNotMatch(w, /No verifier is supplied until engineering\/CHG43/);
  assert.match(job, /bash "\$packages_sh" confirm-with-verifier "\$STAGED\/receipt\.json"/);
  assert.doesNotMatch(job, /bash "\$packages_sh" confirm "/, 'the command line Confirm, which takes no verifier, is no longer called');
});

test('GAP4: no other production file of the repository imports a Sigstore library', () => {
  const files = spawnSync('git', ['ls-files', '-z'], { cwd: repo, encoding: 'utf8' }).stdout.split('\0').filter((f) => /\.(m|c)?[jt]s$/.test(f));
  assert.ok(files.length > 100, 'the repository is listed');
  const allowed = (f: string) => f.startsWith('engineering/13-source/github/scripts/provenance/') || f.startsWith('.github/scripts/provenance/') || f.startsWith('packages/kaal-hosts/11-requirements/') || f.includes('/02-changes/');
  const importers = files.filter((f) => !allowed(f) && /from ['"]@sigstore\/|import\(['"]@sigstore\/|require\(['"]@sigstore\//.test(readFileSync(join(repo, f), 'utf8')));
  assert.deepEqual(importers, []);
  assert.ok(readFileSync(join(scriptsSource, 'provenance/verifier.mjs'), 'utf8').includes('@sigstore/verify'), 'the verifier folder is the one that does');
});
