/*---
id: TC31
guid: b4274e9b-5ac1-4b11-97fe-b76405f51427
verifies: [8a97b05e-8dfb-4795-80bc-ad5a7a37b2d5]
---*/
// Change Case of CHG14: it dies with the Change. It reads the workflow source, and runs the real judge on it.
// engineering/CHG74: restated for the shape the workflow has since CHG25-27; the intent is unchanged: before kaal-hosts is verified, what its Cases need exists, and nothing is skipped, masked or weakened.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

// engineering/CHG74: KAAL_WORKFLOW_UNDER_TEST names a mutated copy of the workflow, so that each assertion can be shown to go RED (the DO does this for every revised test).
const y = readFileSync(process.env.KAAL_WORKFLOW_UNDER_TEST || new URL('../../../../13-source/github/workflows/kaal-hosts.yml', import.meta.url), 'utf8');
const at = (re: RegExp, t = y) => { const i = t.search(re); assert.ok(i >= 0, String(re) + ' is in the workflow'); return i; };

// The workflow with its comment lines removed, and one job of it by its fixed name (item 1: a row has a fixed name).
const code = (t: string) => t.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');
const jobBlock = (c: string, name: string): string => {
  const jobs = c.slice(c.indexOf('\njobs:')).split(/\n(?=  [A-Za-z0-9_-]+:\n)/);
  const j = jobs.find((b) => new RegExp('^    name: ' + name.replace(/[()]/g, '\\$&') + '$', 'm').test(b));
  assert.ok(j, 'the row ' + name + ' exists by its fixed name');
  return j as string;
};
// The real judge on the source workflow in a scratch root: the findings of item 5 (a failure is never concealed) for kaal-hosts.yml.
const item5 = (): string[] => {
  const wf = new URL('../../../../13-source/github/workflows/', import.meta.url).pathname;
  const judge = new URL('../../../../../.github/scripts/judge-workflows.sh', import.meta.url).pathname;
  const d = mkdtempSync(join(tmpdir(), 'chg74-'));
  for (const q of ['.github/workflows', 'engineering/13-source/github/workflows', 'engineering/.kaal/config', 'packages/kaal-hosts']) mkdirSync(join(d, q), { recursive: true });
  copyFileSync(wf + 'standard.md', join(d, 'engineering/13-source/github/workflows/standard.md'));
  copyFileSync(process.env.KAAL_WORKFLOW_UNDER_TEST || wf + 'kaal-hosts.yml', join(d, '.github/workflows/kaal-hosts.yml'));
  writeFileSync(join(d, 'engineering/.kaal/config/engineering.conf'), 'workflows = \n');
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync('bash', [judge, d], { encoding: 'utf8', env });
  const result = JSON.parse(r.stdout || 'null'); assert.ok(result, 'the judge answered: ' + r.stderr.slice(0, 200));
  return (result.findings ?? []).filter((f: any) => f.item === 5 && String(f.workflow ?? f.where?.file ?? '').endsWith('kaal-hosts.yml')).map((f: any) => f.verdict + ': ' + (f.reason ?? f.observed));
};

test('GAP1: SHARES is compiled and installed, kaal-hosts compiled and kaal-shares observed before kaal-hosts is verified', () => {
  const c = code(y);
  // What the Cases need is made once, by prepare hosts (Pick and Pack by PACKAGES), and every verifying row waits for it.
  const prepare = jobBlock(c, 'prepare hosts');
  assert.ok(at(/packages-tool\.sh pick packages\/kaal-hosts/, prepare) < at(/packages-tool\.sh pack /, prepare), 'Pick comes before Pack');
  for (const row of ['verify hosts standard', 'open hosts changes', 'open hosts releases', 'verify OS (Linux)', 'verify OS (Windows)', 'verify OS (macOS)', 'verify GitHub (fake)'])
    assert.match(jobBlock(c, row), /needs: prepare-hosts/, row + ' waits for prepare hosts');
  // The source test installs its locked dependencies and compiles the package before it runs the Cases.
  const v = jobBlock(c, 'verify hosts standard');
  assert.ok(at(/npm ci --ignore-scripts/, v) < at(/npm run build/, v) && at(/npm run build/, v) < at(/npm run test:source/, v), 'install, then build, then the Cases');
  assert.match(v, /HOSTS_TARGET_GITHUB: fake/, 'the GitHub target is the fake');
  // The installed rows run the one tarball that prepare hosts made, bound by its digest.
  for (const row of ['verify OS (Linux)', 'verify OS (Windows)', 'verify OS (macOS)', 'verify GitHub (fake)']) {
    const j = jobBlock(c, row);
    assert.match(j, /EXPECTED: \$\{\{ needs\.prepare-hosts\.outputs\.digest \}\}/, row + ' is bound to the digest of the prepared tarball');
    assert.match(j, /npm install --ignore-scripts "\$GITHUB_WORKSPACE\/hosts-tarball\/kaal-hosts\.tgz"/, row + ' installs the one tarball');
  }
});

test('GAP1: nothing is skipped, masked or weakened', () => {
  const c = code(y);
  assert.doesNotMatch(c, /continue-on-error|--skip|--exclude|--grep/);
  assert.doesNotMatch(c, /workflow_call|workflow_run/);
  assert.match(y, /contents:\s*read/);
  // A concealed failure (|| true after a runner or a verification) is what the judge's item 5 finds; a harmless jq or sed extraction is not one.
  assert.deepEqual(item5(), [], 'the judge finds no concealed failure of any verdict in kaal-hosts.yml');
});
