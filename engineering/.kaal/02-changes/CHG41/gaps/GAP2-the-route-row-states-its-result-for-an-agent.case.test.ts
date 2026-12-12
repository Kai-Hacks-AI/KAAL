/*---
id: TC626
guid: e6614741-a249-4cd8-aa92-8ec54738eab6
verifies: [f614d56e-fb8d-4b3b-9719-bf67a3fd289b]
---*/
// Change Test Case of CHG41: it dies with the Change. The real line script runs against a temporary main checkout; the summary and the output are read back.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const line = join(repo, 'engineering/13-source/github/scripts/route-line.sh');
const workflow = readFileSync(join(repo, 'engineering/13-source/github/workflows/kaal-releases.yml'), 'utf8');
const job = workflow.split(/^  (?=[a-z-]+:\n)/m).find((j) => /name: route\n/.test(j)) ?? '';

const mainCheckout = (configs: Record<string, string>) => {
  const root = mkdtempSync(join(tmpdir(), 'chg41b-'));
  const pkg = join(repo, 'packages/kaal-releases');
  cpSync(pkg, join(root, 'packages/kaal-releases'), { recursive: true, filter: (s) => s !== join(pkg, 'dist') });
  for (const [path, text] of Object.entries(configs)) { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); }
  return root;
};
const WIRE = { '.github/.kaal/config/release.conf': 'any -> wire/* -> main\n' };
const run = (args: string[], env: Record<string, string> = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg41o-'));
  const out = join(dir, 'output'); const sum = join(dir, 'summary');
  writeFileSync(out, ''); writeFileSync(sum, '');
  const r = spawnSync('bash', [line, ...args], { encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: sum, GITHUB_SHA_HEAD: 'abc123', ...env } });
  const m = readFileSync(out, 'utf8').match(/^result=(.*)$/m);
  return { r, result: m ? JSON.parse(m[1]) : undefined, summary: readFileSync(sum, 'utf8') };
};
const ask = (root: string, from: string, into: string, paths: string[]) => {
  const list = join(root, 'changed.txt'); writeFileSync(list, paths.join('\n') + '\n');
  return run([root, from, into, list]);
};

test('GAP2: a PASS states a result for an agent, from the value the summary shows', () => {
  assert.ok(existsSync(line));
  const { r, result, summary } = ask(mainCheckout(WIRE), 'wire/x', 'main', ['.github/workflows/a.yml']);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(result, 'a result= output is written');
  assert.equal(result.row, 'route'); assert.equal(result.outcome, 'PASS');
  assert.deepEqual(result.failed, []); assert.equal(result.os, 'Linux'); assert.equal(result.artifact, 'abc123');
  assert.match(summary, /route: PASS \(1 path, 1 governed\)/);
});

test('GAP2: a FAIL names the refused paths in the result and the summary', () => {
  const { r, result, summary } = ask(mainCheckout(WIRE), 'feature/x', 'main', ['.github/workflows/a.yml', 'packages/kaal-hosts/README.md']);
  assert.notEqual(r.status, 0);
  assert.equal(result?.outcome, 'FAIL');
  assert.deepEqual(result.failed, ['.github/workflows/a.yml']);
  assert.match(summary, /route: FAIL \(/);
});

test('GAP2: UNKNOWN and ERROR are stated as themselves, never as PASS or as each other', () => {
  const u = ask(mainCheckout({ '.github/.kaal/config/release.conf': 'any -> wire/*\n' }), 'wire/x', 'main', ['.github/workflows/a.yml']);
  assert.equal(u.result?.outcome, 'UNKNOWN');
  const e = run([]);
  assert.equal(e.result?.outcome, 'ERROR');
  assert.notEqual(e.r.status, 0);
});

test('GAP2: a verdict stated by an earlier step (the queue, the changed paths) is written the same way', () => {
  const { r, result, summary } = run(['--stated', 'route: UNKNOWN (the merge group carries 2 pull requests)']);
  assert.notEqual(r.status, 0);
  assert.equal(result?.outcome, 'UNKNOWN');
  assert.match(result.reason, /2 pull requests/);
  assert.match(summary, /route: UNKNOWN/);
});

test('GAP2: the job exposes the result as an output and routes its own failures through the line script', () => {
  assert.ok(job.length > 0);
  assert.match(job, /outputs:\s*\n\s*result: \$\{\{ steps\.[a-z-]+\.outputs\.result \}\}/);
  assert.match(job, /route-line\.sh --stated/, 'the failures before the line script are stated through it');
});
