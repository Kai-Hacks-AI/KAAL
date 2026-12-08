/*---
id: TC45
guid: a275a117-b48a-4551-a536-a14107f9e9e0
verifies: [4affefff-4a5c-4977-9bfc-fa5d9bfd4ab7]
---*/
// Change Case of CHG26: it dies with the Change. It reads the workflow sources only.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = new URL('../../../wiring/workflows/', import.meta.url);
const hosts = readFileSync(new URL('kaal-hosts.yml', dir), 'utf8');

test('GAP1: the OS rows have fixed names, not a matrix name', () => {
  for (const os of ['Linux', 'Windows', 'macOS']) assert.match(hosts, new RegExp('name: verify OS \\(' + os + '\\)$', 'm'), 'verify OS (' + os + ') is a fixed name');
  assert.doesNotMatch(hosts, /name:[^\n]*\$\{\{ *matrix\./, 'no row name is taken from a matrix');
});

test('GAP1: kaal-engineering.yml, once on main, has fixed names too', () => {
  const f = new URL('kaal-engineering.yml', dir);
  if (!existsSync(f)) return; // The engineering part of the DO waits for the CHG22 promotion; until then this assertion has nothing to read.
  const e = readFileSync(f, 'utf8');
  assert.match(e, /name: check code \(GitHub Actions\)$/m);
  assert.match(e, /name: check code \(JS\/TS\)$/m);
  assert.doesNotMatch(e, /name:[^\n]*\$\{\{ *matrix\./);
});

const cut = (w, from, to) => {
  const a = w.indexOf(from);
  const b = w.indexOf(to, a);
  assert.ok(a >= 0 && b > a, 'the block between "' + from + '" and "' + to + '" is found');
  return w.slice(a, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};
const outputs = (text) => Object.fromEntries(text.split('\n').filter((l) => /^[a-z]+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));

test('GAP1: verify hosts rejects incomplete evidence, shown by running its own check, not by matching words', () => {
  // The evidence check is cut out of the workflow source and run on synthetic TAP summaries.
  const block = cut(hosts, '# evidence-check-begin', '# evidence-check-end');
  const d = mkdtempSync(join(tmpdir(), 'chg26-'));
  const good = ['tests 5', 'suites 0', 'pass 5', 'fail 0', 'cancelled 0', 'skipped 0', 'todo 0'];
  const run = (lines, extra = '', rc = '0') => {
    writeFileSync(join(d, 'test.out'), lines.map((l) => '# ' + l).join('\n') + extra + (lines.length ? '\n' : ''));
    writeFileSync(join(d, 'out'), '');
    writeFileSync(join(d, 'sum'), '');
    const r = spawnSync('bash', ['-e', '-c', 'rc=' + rc + '\n' + block], { env: { ...process.env, RUNNER_TEMP: d, GITHUB_OUTPUT: join(d, 'out'), GITHUB_STEP_SUMMARY: join(d, 'sum'), GITHUB_SHA_HEAD: 'abc123' }, encoding: 'utf8' });
    const result = JSON.parse(outputs(readFileSync(join(d, 'out'), 'utf8')).result);
    return { status: r.status, result, summary: readFileSync(join(d, 'sum'), 'utf8') };
  };
  const without = (k) => good.filter((l) => !l.startsWith(k + ' '));
  const set = (k, v) => good.map((l) => (l.startsWith(k + ' ') ? k + ' ' + v : l));
  const rejects = (name, r, outcome) => {
    assert.notEqual(r.status, 0, name + ' is rejected');
    assert.equal(r.result.outcome, outcome, name + ': the machine outcome is ' + outcome);
    assert.ok(r.summary.includes(outcome), name + ': the human summary says the same outcome');
  };
  const ok = run(good);
  assert.equal(ok.status, 0, 'a complete passing summary is accepted');
  assert.equal(ok.result.outcome, 'PASS');
  assert.ok(ok.summary.includes('PASS') && ok.result.artifact === 'abc123', 'the passing summary and output agree and name the artifact');
  rejects('a missing summary', run([]), 'UNKNOWN');
  rejects('a missing summary after a crash', run([], '', '7'), 'ERROR');
  rejects('a summary line missing', run(without('tests')), 'UNKNOWN');
  rejects('zero tests', run(set('tests', 0).map((l) => (l.startsWith('pass ') ? 'pass 0' : l))), 'UNKNOWN');
  rejects('a failed test', run(set('fail', 1), '\nnot ok 3 - the broken one'), 'FAIL');
  assert.deepEqual(run(set('fail', 1), '\nnot ok 3 - the broken one').result.failed, ['the broken one'], 'the failed Case is named');
  rejects('a cancelled test', run(set('cancelled', 1)), 'FAIL');
  rejects('a skipped test', run(set('skipped', 1)), 'FAIL');
  rejects('a TODO test', run(set('todo', 1)), 'FAIL');
  rejects('counts that do not add up', run(set('pass', 4)), 'FAIL');
  rejects('complete passing counts with a failing runner exit', run(good, '', '1'), 'FAIL');
  // The evidence check of the strict row judges the source test alone. Nothing is left out: test:excluded is gone (item 8).
  assert.doesNotMatch(hosts, /test:excluded|has_excluded|excludedCount/, 'the exclusion bridge is gone from the workflow');
  assert.equal(ok.result.excluded, undefined, 'the strict result carries no exclusion list');
});

test('GAP1: verify hosts changes reports every Change, never silently, and fails only when it cannot report', () => {
  // The changes check is cut out of the workflow source and run on synthetic JUnit output of test:changes.
  const block = cut(hosts, '# changes-check-begin', '# changes-check-end');
  const d = mkdtempSync(join(tmpdir(), 'chg26-ch-'));
  // JUnit, as `node --test --test-reporter=junit` writes it: one testcase per Case, with the file it ran from.
  const file = (path, leaves) => leaves.map((l) => '\t<testcase name="' + l[1] + '" time="0.1" classname="test" file="' + path + '"' + (l[0] ? '' : ' failure="boom"') + (l[2] ? '>\n\t\t<skipped type="' + (l[2] === 'TODO' ? 'todo' : 'skipped') + '" message="true"/>\n\t</testcase>' : (l[0] ? '/>' : '>\n\t\t<failure type="testCodeFailure" message="boom"/>\n\t</testcase>'))).join('\n');
  const summary = (t) => '\t<!-- tests ' + t + ' -->\n\t<!-- pass 0 -->';
  const run = (tap, { has = 'true', rc = '0' } = {}) => {
    writeFileSync(join(d, 'changes.xml'), tap);
    writeFileSync(join(d, 'out'), '');
    writeFileSync(join(d, 'sum'), '');
    const r = spawnSync('bash', ['-e', '-c', 'rc=' + rc + '\nhas_changes=' + has + '\n' + block], { env: { ...process.env, RUNNER_TEMP: d, GITHUB_OUTPUT: join(d, 'out'), GITHUB_STEP_SUMMARY: join(d, 'sum'), GITHUB_SHA_HEAD: 'abc123' }, encoding: 'utf8' });
    const result = JSON.parse(outputs(readFileSync(join(d, 'out'), 'utf8')).result);
    return { status: r.status, result, summary: readFileSync(join(d, 'sum'), 'utf8') };
  };
  const tap = [
    file('/r/02-changes/CHG9/gaps/GAP1.case.test.ts', [[true, 'a'], [false, 'b'], [true, 'c', 'SKIP']]),
    file('/r/02-changes/CHG9/blocks/BLK1.case.test.ts', [[true, 'd', 'TODO']]),
    file('/r/02-changes/CHG12/gaps/GAP1.case.test.ts', [[true, 'e'], [true, 'f']]),
    summary(6),
  ].join('\n') + '\n';
  const r = run(tap, { rc: '1' });
  assert.equal(r.status, 0, 'the job is green when it ran and reported, although a Change Case is RED by design');
  assert.equal(r.result.outcome, 'FAIL', 'the outcome states the truth: a failing Case is FAIL');
  assert.equal(r.result.row, 'verify hosts changes');
  const by = Object.fromEntries(r.result.changes.map((c) => [c.change, c]));
  assert.deepEqual(by.CHG9, { change: 'CHG9', tests: 4, pass: 1, fail: 1, skipped: 1, todo: 1 }, 'CHG9 is counted per Case: pass, fail, skipped and TODO');
  assert.deepEqual(by.CHG12, { change: 'CHG12', tests: 2, pass: 2, fail: 0, skipped: 0, todo: 0 }, 'CHG12 is counted apart');
  assert.ok(r.summary.includes('CHG9') && r.summary.includes('CHG12') && r.summary.includes('FAIL'), 'the summary lists every Change and states the same outcome');
  assert.equal(run(file('/r/02-changes/CHG12/gaps/G.case.test.ts', [[true, 'x']]) + '\n' + summary(1)).result.outcome, 'PASS', 'all passing is PASS');
  assert.equal(run(file('/r/02-changes/CHG12/gaps/G.case.test.ts', [[true, 'x'], [true, 'y', 'SKIP']]) + '\n' + summary(2)).result.outcome, 'UNKNOWN', 'a skipped Case is UNKNOWN, not PASS');
  const none = run(summary(0) + '\n');
  assert.equal(none.status, 0, 'no change Cases is a stated empty list, not an error');
  assert.deepEqual(none.result.changes, []);
  const missing = run('', { has: 'false' });
  assert.equal(missing.status, 0, 'a package without test:changes does not fail the job');
  assert.equal(missing.result.outcome, 'UNKNOWN', 'a missing test:changes script is UNKNOWN');
  const crashed = run('Could not find x\n', { rc: '7' });
  assert.notEqual(crashed.status, 0, 'a run that cannot report fails the job');
  assert.equal(crashed.result.outcome, 'ERROR');
  assert.ok(crashed.summary.includes('ERROR'));
});

test('GAP1: identify says what it decided, and a no-change is told apart from a change', () => {
  const block = cut(hosts, 'files=$(git diff', '\n\n  prepare-hosts');
  const repo = mkdtempSync(join(tmpdir(), 'chg26-id-'));
  const git = (...a) => spawnSync('git', a, { cwd: repo, encoding: 'utf8' });
  git('init', '-q'); git('config', 'user.email', 'a@b.c'); git('config', 'user.name', 'n');
  writeFileSync(join(repo, 'a.txt'), '1'); git('add', '-A'); git('commit', '-qm', 'base');
  const base = git('rev-parse', 'HEAD').stdout.trim();
  const decide = (file) => {
    spawnSync('mkdir', ['-p', join(repo, 'packages/kaal-hosts'), join(repo, 'docs')]);
    writeFileSync(join(repo, file), String(Math.random())); git('add', '-A'); git('commit', '-qm', 'next');
    const head = git('rev-parse', 'HEAD').stdout.trim();
    writeFileSync(join(repo, 'out'), ''); writeFileSync(join(repo, 'sum'), '');
    const r = spawnSync('bash', ['-e', '-c', block], { cwd: repo, env: { ...process.env, BASE_SHA: base, HEAD_SHA: head, GITHUB_OUTPUT: join(repo, 'out'), GITHUB_STEP_SUMMARY: join(repo, 'sum') }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const o = outputs(readFileSync(join(repo, 'out'), 'utf8'));
    return { o, decision: JSON.parse(o.decision), summary: readFileSync(join(repo, 'sum'), 'utf8') };
  };
  const none = decide('docs/x.md');
  assert.equal(none.o.changed, 'false');
  assert.equal(none.decision.changed, false);
  assert.deepEqual(none.decision.files, []);
  assert.ok(none.decision.watched.length > 0, 'when nothing matched, the watched paths are named');
  assert.ok(none.decision.rows.length >= 6 && none.decision.rows.every((r) => r.runs === false && r.reason.length > 0), 'every row is listed as skipped, with a reason');
  assert.ok(none.summary.includes(none.decision.watched[0]) && /skipped/.test(none.summary), 'the summary says so in words');
  const some = decide('packages/kaal-hosts/x.ts');
  assert.equal(some.decision.changed, true);
  assert.deepEqual(some.decision.files, ['packages/kaal-hosts/x.ts']);
  assert.ok(some.decision.rows.every((r) => r.runs === true), 'every row is listed as running');
  assert.ok(some.summary.includes('packages/kaal-hosts/x.ts'), 'the summary lists the matched files');
  assert.deepEqual(some.decision.rows.map((r) => r.name), none.decision.rows.map((r) => r.name), 'the same rows, named as the jobs are named');
  assert.ok(some.decision.rows.some((r) => r.name === 'verify hosts changes'), 'the change row is part of the decision');
  assert.match(hosts, /name: verify hosts changes$/m, 'verify hosts changes is a fixed name');
});

// Transitional, a ratchet: a workflow on main that predates the standard is listed with the Change whose DO brings it to it. The DO removes its line; nothing may be added.
const until = { 'kaal-guides.yml': 'CHG23', 'kaal-tests.yml': 'the KAAL tests workflow Change' };
const all = readdirSync(dir).filter((f) => /^kaal-.*\.yml$/.test(f) && !(f in until));

test('GAP1: the standard holds for every KAAL workflow on main, not for hosts alone', () => {
  assert.ok(all.includes('kaal-hosts.yml'), 'the workflows are listed');
  for (const f of all) {
    const w = readFileSync(new URL(f, dir), 'utf8');
    assert.match(w, /decision=/, f + ': the identify job outputs its decision as data');
    for (const k of ['changed', 'files', 'rows']) assert.match(w, new RegExp('\\b' + k + ':'), f + ': the decision carries ' + k);
    assert.match(w, /result=/, f + ': the rows output their result as data');
    for (const k of ['outcome', 'counts', 'failed', 'artifact']) assert.match(w, new RegExp('\\b' + k + ':'), f + ': the result carries ' + k);
    for (const o of ['PASS', 'FAIL', 'UNKNOWN', 'ERROR']) assert.ok(w.includes(o), f + ': the outcome can say ' + o);
    assert.match(w, /GITHUB_STEP_SUMMARY/, f + ': a job summary shows it to a person');
    assert.doesNotMatch(w, /name:[^\n]*\$\{\{ *matrix\.(?!skill|consumer|name_dynamic)/, f + ': a row that may be required has no matrix name');
  }
});

test('the installed rows do not claim counts or failed Cases they do not have', () => {
  for (const row of ['verify OS \\(', 'verify GitHub \\(fake\\)']) assert.match(hosts, new RegExp(row));
  const installed = hosts.slice(hosts.indexOf('verify-os-linux:'));
  assert.ok((installed.match(/counts: null, failed: null/g) ?? []).length >= 4, 'each installed row states counts and failed as unavailable (null), not as zero or empty');
  assert.doesNotMatch(installed, /counts: \{|failed: \[\]/, 'no installed row represents unavailable evidence as known');
  assert.match(installed, /unavailable/, 'the summary says so in words');
});
