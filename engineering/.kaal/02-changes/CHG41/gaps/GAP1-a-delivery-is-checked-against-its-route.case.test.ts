/*---
id: TC624
guid: 9a422bd3-cae9-4e70-8d51-28fcf49651fb
verifies: [f9e2296f-8e12-4d6a-9822-86d33a9f2e2c]
---*/
// Change Test Case of CHG41: it dies with the Change. The real RELEASES command and the real line script run against a temporary main checkout.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const line = join(repo, 'engineering/.kaal/wiring/workflows/route-line.sh');
const workflow = readFileSync(join(repo, 'engineering/.kaal/wiring/workflows/kaal-releases.yml'), 'utf8');

// A temporary "main checkout": the package as installed here, and the route configs under judgement.
const mainCheckout = (configs: Record<string, string>) => {
  const root = mkdtempSync(join(tmpdir(), 'chg41-'));
  const pkg = join(repo, 'packages/kaal-releases');
  cpSync(pkg, join(root, 'packages/kaal-releases'), { recursive: true, filter: (s) => s !== join(pkg, 'dist') });
  for (const [path, text] of Object.entries(configs)) { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); }
  return root;
};
const WIRE = { '.github/.kaal/config/release.conf': 'any -> wire/* -> main\n' };
const ask = (root: string, from: string, into: string, paths: string[]) => {
  const list = join(root, 'changed.txt');
  writeFileSync(list, paths.join('\n') + '\n');
  return spawnSync('bash', [line, root, from, into, list], { encoding: 'utf8' });
};
const first = (r: { stdout: string }) => r.stdout.split('\n').filter((l) => l.startsWith('route:'));

test('GAP1: a governed delivery that fits passes in one line', () => {
  const r = ask(mainCheckout(WIRE), 'wire/x', 'main', ['.github/workflows/a.yml']);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(first(r).length, 1);
  assert.match(first(r)[0], /^route: PASS \(1 path, 1 governed\)$/);
});

test('GAP1: an ungoverned delivery passes', () => {
  const r = ask(mainCheckout(WIRE), 'feature/x', 'main', ['packages/kaal-hosts/README.md']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(first(r)[0], /^route: PASS \(1 path, 0 governed\)$/);
});

test('GAP1: a delivery that does not fit fails, names the path and the Skill', () => {
  const r = ask(mainCheckout(WIRE), 'feature/x', 'main', ['.github/workflows/a.yml', 'packages/kaal-hosts/README.md']);
  assert.notEqual(r.status, 0);
  assert.equal(first(r).length, 1);
  assert.match(first(r)[0], /^route: FAIL \(.*\.github\/workflows\/a\.yml: .*\) → skill kaal-releases$/);
  assert.ok(!/UNKNOWN/.test(first(r)[0]));
});

test('GAP1: a configuration that cannot be read is UNKNOWN, not FAIL and not PASS', () => {
  const r = ask(mainCheckout({ '.github/.kaal/config/release.conf': 'any -> wire/*\n' }), 'wire/x', 'main', ['.github/workflows/a.yml']);
  assert.notEqual(r.status, 0);
  assert.match(first(r)[0], /^route: UNKNOWN \(/);
});

test('GAP1: no changed path and a misused command are never PASS', () => {
  assert.ok(existsSync(line), 'route-line.sh exists');
  const none = ask(mainCheckout(WIRE), 'wire/x', 'main', []);
  assert.notEqual(none.status, 0);
  assert.match(first(none)[0] ?? '', /^route: UNKNOWN \(/, 'no path states UNKNOWN');
  const missing = spawnSync('bash', [line, join(tmpdir(), 'chg41-does-not-exist'), 'wire/x', 'main', '/dev/null'], { encoding: 'utf8' });
  assert.notEqual(missing.status, 0);
  assert.match(missing.stdout, /^route: (UNKNOWN|ERROR) \(/m, 'a command that cannot run is stated, never PASS');
});

test('GAP1: a collector whose own policy would allow the delivery is judged by main\'s policy', () => {
  const main = mainCheckout(WIRE);
  const collector = mainCheckout({ '.github/.kaal/config/release.conf': 'any -> any -> main\n' });
  const target = 'kaal/engineering/x';
  assert.equal(ask(collector, 'feature/x', target, ['.github/workflows/a.yml']).status, 0, 'the collector\'s own policy would allow it');
  const r = ask(main, 'feature/x', target, ['.github/workflows/a.yml']);
  assert.notEqual(r.status, 0, 'main\'s policy refuses it');
  assert.match(first(r)[0] ?? '', /^route: FAIL \(/);
});

const source = join(repo, 'engineering/.kaal/wiring/workflows/route-source.sh');
const fakeGh = (answer: string) => {
  const bin = mkdtempSync(join(tmpdir(), 'chg41-gh-'));
  writeFileSync(join(bin, 'gh'), '#!/usr/bin/env bash\n' + answer + '\n', { mode: 0o755 });
  return bin;
};
// A temporary repository whose group is `n` squash-style commits on top of the group base.
const group = (n: number) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg41-group-'));
  const g = (...a: string[]) => spawnSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd: dir, encoding: 'utf8' });
  g('init', '-q', '-b', 'main');
  writeFileSync(join(dir, 'a'), '0'); g('add', '-A'); g('commit', '-q', '-m', 'base');
  const base = g('rev-parse', 'HEAD').stdout.trim();
  for (let i = 1; i <= n; i++) { writeFileSync(join(dir, 'a'), String(i)); g('commit', '-q', '-am', 'pr ' + i + ' (#' + i + ')'); }
  return { dir, base, head: g('rev-parse', 'HEAD').stdout.trim() };
};
const queue = (ref: string, gh: string, n = 1) => {
  const { dir, base, head } = group(n);
  return spawnSync('bash', [source, ref, base, head], { cwd: dir, encoding: 'utf8', env: { ...process.env, PATH: gh + ':' + process.env.PATH, GITHUB_REPOSITORY: 'o/r' } });
};

test('GAP1: the pull request behind a merge queue branch is recovered, and anything else is UNKNOWN', () => {
  assert.ok(existsSync(source), 'route-source.sh exists');
  const ok = queue('gh-readonly-queue/main/pr-123-0123abcd', fakeGh('echo "wire/x main"'));
  assert.equal(ok.status, 0, ok.stderr);
  assert.equal(ok.stdout.trim(), 'wire/x main');
  const noNumber = queue('gh-readonly-queue/main/nothing', fakeGh('echo "wire/x main"'));
  assert.notEqual(noNumber.status, 0);
  assert.match(noNumber.stdout, /^route: UNKNOWN \(/m);
  const unreadable = queue('gh-readonly-queue/main/pr-123-0123abcd', fakeGh('exit 1'));
  assert.notEqual(unreadable.status, 0);
  assert.match(unreadable.stdout, /^route: UNKNOWN \(/m);
});

test('GAP1: a merge group of more than one pull request is ambiguous and is never PASS', () => {
  const two = queue('gh-readonly-queue/main/pr-2-0123abcd', fakeGh('echo "wire/x main"'), 2);
  assert.notEqual(two.status, 0);
  assert.match(two.stdout, /^route: UNKNOWN \(.*2 pull requests/m, 'the number found is named');
  assert.ok(!/wire\/x main/.test(two.stdout), 'no source is guessed from the last pull request');
});

test('GAP1: the row is a job that takes the command, the line and the policy from main and judges pull requests and merge groups', () => {
  assert.ok(existsSync(line), 'route-line.sh exists');
  const job = workflow.split(/^  (?=[a-z-]+:\n)/m).find((j) => /name: route\n/.test(j)) ?? '';
  assert.ok(job.length > 0, 'a job named route exists');
  assert.match(job, /pull-requests: read/, 'it reads the pull request behind a queue branch with a read-only token');
  assert.equal((workflow.match(/pull-requests: read/g) ?? []).length, 1, 'no other job holds it');
  assert.doesNotMatch(job, /github\.event_name == 'pull_request'\s*$/m, 'it is not limited to pull requests: the queue is judged too');
  assert.match(job, /ref: main\n/, 'it checks out main itself');
  assert.ok(!/BASE_SHA/.test(job), 'never the base of the pull request, which for a collector may carry another policy');
  assert.match(job, /bash main-checkout\/engineering\/\.kaal\/wiring\/workflows\/route-line\.sh/, 'it calls the line from the base checkout');
  assert.ok(!/bash engineering\/\.kaal\/wiring\/workflows\/route-line\.sh/.test(job), 'never from the delivery');
  assert.ok(!/There is no `route` row/.test(workflow), 'the comment that denies the row is replaced');
});
