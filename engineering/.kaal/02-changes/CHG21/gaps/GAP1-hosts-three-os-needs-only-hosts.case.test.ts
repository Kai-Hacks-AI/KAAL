/*---
id: TC40
guid: 6b39b4ab-5b79-42bb-afc2-df5417b3cd1e
verifies: [58a5b7c1-3214-4363-9c1c-416f78197f1d]
---*/
// Change Case of CHG21: it dies with the Change. It reads the workflow source, and runs the real judge on it.
// engineering/CHG74: restated for the shape the workflow has since CHG25-27; the intent is unchanged: the three operating systems run the package, with nothing but kaal-hosts (and the one packer that makes its tarball), bound to the verified revision, nothing masked.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

// engineering/CHG74: KAAL_WORKFLOW_UNDER_TEST names a mutated copy of the workflow, so that each assertion can be shown to go RED (the DO does this for every revised test).
const y = readFileSync(process.env.KAAL_WORKFLOW_UNDER_TEST || new URL('../../../../13-source/github/workflows/kaal-hosts.yml', import.meta.url), 'utf8');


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

test('GAP1: the three operating systems run the package install, build and test, in the package', () => {
  const c = code(y);
  for (const [os, runner] of [['Linux', 'ubuntu-latest'], ['Windows', 'windows-latest'], ['macOS', 'macos-latest']]) assert.match(jobBlock(c, 'verify OS (' + os + ')'), new RegExp('runs-on: ' + runner + '$', 'm'), runner + ' runs ' + os);
  // The package itself: its locked install, its build and its source test run in the package folder.
  const v = jobBlock(c, 'verify hosts standard');
  assert.match(v, /working-directory: packages\/kaal-hosts/, 'the steps run in the package');
  for (const step of [/npm ci --ignore-scripts/, /npm run build/, /npm run test:source/]) assert.match(v, step);
  // On each system the packed package is installed and its own self test runs (the bounded item 6 exception).
  for (const os of ['Linux', 'Windows', 'macOS']) { const j = jobBlock(c, 'verify OS (' + os + ')'); assert.match(j, /npm install --ignore-scripts "\$GITHUB_WORKSPACE\/hosts-tarball\/kaal-hosts\.tgz"/); assert.match(j, /kaal-hosts verify self --abstraction os/); }
});

test('GAP1: nothing but kaal-hosts is used', () => {
  const c = code(y);
  assert.doesNotMatch(c, /kaal-tests|kaal-shares|kaal-controls|affected-packages/, 'no other package and no selection helper');
  // The one other package is PACKAGES, only to Pick and Pack the tarball (item 12: through its declared bin entry), only in prepare hosts.
  const outside = c.replace(jobBlock(c, 'prepare hosts'), '');
  assert.doesNotMatch(outside, /kaal-packages|packages-tool\.sh/, 'PACKAGES is used by prepare hosts alone');
  assert.deepEqual([...new Set([...c.matchAll(/^\s+name: (kaal-[a-z-]+)$/gm)].map((m) => m[1]))], ['kaal-hosts-tarball'], 'the only artifact (uploaded once, downloaded by the installed rows) is the one tarball');
  assert.doesNotMatch(c, /observer/i, 'no Observer report is produced');
});

test('GAP1: the result is bound to the head SHA, triggered by the package path, nothing masked', () => {
  const c = code(y);
  // Since CHG27 the revision verified is the merge result (github.sha), which TC48 holds in full; the one other checkout reads the confs of main.
  const refs = [...c.matchAll(/uses: actions\/checkout@[^\n]*\n(?:[^\n]*\n){0,4}?\s+ref: ([^\n]+)/g)].map((m) => m[1].trim());
  assert.ok(refs.length > 0 && refs.every((r) => r === '${{ github.sha }}' || r === 'main'), 'every checkout is the merge result, or main for the confs');
  assert.ok(refs.filter((r) => r === 'main').length <= 1);
  // The decision is by the conf of HOSTS and not by a path filter of the trigger; the verified revision is named in it.
  assert.doesNotMatch(c, /^\s+paths:/m, 'no path filter on the trigger');
  assert.match(jobBlock(c, 'identify hosts impact'), /verified=\$\(git rev-parse HEAD\)/, 'the decision states the revision it verified');
  assert.match(jobBlock(c, 'identify hosts impact'), /impact\.sh --main main-checkout --capability hosts/, 'the decision is by the conf of HOSTS');
  assert.doesNotMatch(c, /continue-on-error|--skip|--exclude/);
  assert.deepEqual(item5(), [], 'the judge finds no concealed failure in kaal-hosts.yml');
});
