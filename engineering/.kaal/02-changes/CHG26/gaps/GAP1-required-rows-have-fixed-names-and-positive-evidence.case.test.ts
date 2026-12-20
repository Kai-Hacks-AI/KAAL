/*---
id: TC45
guid: a275a117-b48a-4551-a536-a14107f9e9e0
verifies: [4affefff-4a5c-4977-9bfc-fa5d9bfd4ab7]
---*/
// Change Case of CHG26: it dies with the Change. It reads the workflow sources only.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = new URL('../../../../13-source/github/workflows/', import.meta.url);
const hosts = readFileSync(new URL('kaal-hosts.yml', dir), 'utf8');

test('GAP1: the OS rows have fixed names, not a matrix name', () => {
  for (const os of ['Linux', 'Windows', 'macOS']) assert.match(hosts, new RegExp('name: verify OS \\(' + os + '\\)$', 'm'), 'verify OS (' + os + ') is a fixed name');
  assert.doesNotMatch(hosts, /name:[^\n]*\$\{\{ *matrix\./, 'no row name is taken from a matrix');
});

// Updated by engineering/CHG70 (the obligation stays valid, its place moved): the checks GitHub judges moved to github.yml with CHG39 and were renamed `check code (Actions)` / `check code (JS/TS)`, and kaal-engineering.yml became a tree of three roots (CHG69). The obligation is the same: names are fixed, never taken from an expression or a matrix.
test('GAP1: kaal-engineering.yml has fixed names, and the GitHub-validated code checks have fixed names in github.yml', () => {
  const e = readFileSync(new URL('kaal-engineering.yml', dir), 'utf8'), g = readFileSync(new URL('github.yml', dir), 'utf8');
  assert.match(g, /name: check code \(Actions\)$/m);
  assert.match(g, /name: check code \(JS\/TS\)$/m);
  for (const text of [e, g]) assert.doesNotMatch(text, /name:[^\n]*\$\{\{/, 'no job name is taken from an expression or a matrix');
  assert.match(e, /^    name: observe engineering standard$/m);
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

test('GAP1: the planned rows report every Change and release, reconcile with the runner, and fail only when they cannot report', () => {
  // engineering/CHG31: the planned check lives in one script, planned-check.sh. It is cut out of the script and run on synthetic JUnit output of test:changes and test:releases. No workflow carries it inline; the script carries it once.
  const script = readFileSync(new URL('../scripts/planned-check.sh', dir), 'utf8');
  assert.equal([...hosts.matchAll(/# planned-check-begin/g)].length, 0, 'no workflow carries the planned check inline');
  assert.equal([...script.matchAll(/# planned-check-begin[\s\S]*?# planned-check-end/g)].length, 1, 'the script carries the check once');
  assert.equal([...hosts.matchAll(/planned-check\.sh/g)].length, 2, 'open hosts changes and open hosts releases each call the script');
  assert.match(hosts, /name: open hosts changes$/m, 'open hosts changes is a fixed name');
  assert.match(hosts, /name: open hosts releases$/m, 'open hosts releases is a fixed name');
  assert.doesNotMatch(hosts, /name: verify hosts changes/, 'the single changes row of amendment 3 is replaced');
  const block = cut(script, '# planned-check-begin', '# planned-check-end');
  const d = mkdtempSync(join(tmpdir(), 'chg26-ch-'));
  // JUnit, as `node --test --test-reporter=junit` writes it: one testcase per Case, with the file it ran from.
  const file = (path, leaves) => leaves.map((l) => '\t<testcase name="' + l[1] + '" time="0.1" classname="test" file="' + path + '"' + (l[0] ? '' : ' failure="boom"') + (l[2] ? '>\n\t\t<skipped type="' + (l[2] === 'TODO' ? 'todo' : 'skipped') + '" message="true"/>\n\t</testcase>' : (l[0] ? '/>' : '>\n\t\t<failure type="testCodeFailure" message="boom"/>\n\t</testcase>'))).join('\n');
  const totals = (t, p, f, s, td, c = 0) => ['tests ' + t, 'suites 0', 'pass ' + p, 'fail ' + f, 'cancelled ' + c, 'skipped ' + s, 'todo ' + td].map((l) => '\t<!-- ' + l + ' -->').join('\n');
  const doc = (cases, tot) => '<?xml version="1.0" encoding="utf-8"?>\n<testsuites>\n' + cases + '\n' + tot + '\n</testsuites>\n';
  const run = (xml, { has = 'true', rc = '0', kind = 'changes', files = '1' } = {}) => {
    writeFileSync(join(d, 'planned.xml'), xml);
    writeFileSync(join(d, 'out'), '');
    writeFileSync(join(d, 'sum'), '');
    const r = spawnSync('bash', ['-e', '-c', 'package=kaal-hosts\nrc=' + rc + '\nkind=' + kind + '\nscope_files=' + files + '\nhas_script=' + has + '\n' + block], { env: { ...process.env, RUNNER_TEMP: d, GITHUB_OUTPUT: join(d, 'out'), GITHUB_STEP_SUMMARY: join(d, 'sum'), GITHUB_SHA_HEAD: 'abc123' }, encoding: 'utf8' });
    const result = JSON.parse(outputs(readFileSync(join(d, 'out'), 'utf8')).result);
    return { status: r.status, result, summary: readFileSync(join(d, 'sum'), 'utf8') };
  };
  const mixed = doc(file('/r/02-changes/CHG9/gaps/GAP1.case.test.ts', [[true, 'a'], [false, 'b'], [true, 'c', 'SKIP']]) + '\n' + file('/r/02-changes/CHG9/gaps/GAP2.case.test.ts', [[true, 'd', 'TODO']]) + '\n' + file('/r/02-changes/CHG12/gaps/GAP1.case.test.ts', [[true, 'e'], [true, 'f']]), totals(6, 3, 1, 1, 1));
  const r = run(mixed, { rc: '1' });
  assert.equal(r.status, 0, 'the job is green when it ran and reported, although a Case is RED by design');
  assert.equal(r.result.outcome, 'FAIL', 'the outcome states the truth: a failing Case is FAIL');
  assert.equal(r.result.row, 'planned hosts changes');
  const by = Object.fromEntries(r.result.changes.map((c) => [c.change, c]));
  assert.deepEqual(by.CHG9, { change: 'CHG9', tests: 4, pass: 1, fail: 1, skipped: 1, todo: 1 }, 'CHG9 is counted per Case: pass, fail, skipped and TODO');
  assert.deepEqual(by.CHG12, { change: 'CHG12', tests: 2, pass: 2, fail: 0, skipped: 0, todo: 0 }, 'CHG12 is counted apart');
  assert.ok(r.summary.includes('CHG9') && r.summary.includes('CHG12') && r.summary.includes('FAIL'), 'the summary lists every Change and states the same outcome');
  const one = (leaves, tot, o) => run(doc(file('/r/02-changes/CHG12/gaps/G.case.test.ts', leaves), tot), o);
  assert.equal(one([[true, 'x']], totals(1, 1, 0, 0, 0)).result.outcome, 'PASS', 'all passing is PASS');
  assert.equal(one([[true, 'x'], [true, 'y', 'SKIP']], totals(2, 1, 0, 1, 0)).result.outcome, 'UNKNOWN', 'a skipped Case is UNKNOWN, not PASS');
  // The releases row: same check, its own key and its own script.
  const rel = run(doc(file('/r/02-changes/CHG12/blocks/BLK1.case.test.ts', [[true, 'x', 'SKIP']]), totals(1, 0, 0, 1, 0)), { kind: 'releases' });
  assert.equal(rel.status, 0);
  assert.equal(rel.result.row, 'planned hosts releases');
  assert.equal(rel.result.outcome, 'UNKNOWN');
  assert.deepEqual(rel.result.releases.map((x) => x.release), ['CHG12'], 'the release row lists its entries under releases');
  assert.ok(rel.summary.includes('release') && rel.summary.includes('CHG12'));
  // Whole folders: the label is the subfolder name, a Change id or a nested version, whatever the Case file is called.
  const ver = run(doc(file('/r/02-releases/0/0/1/rc.0/blocks/BLK1.case.test.ts', [[true, 'v']]) + '\n' + file('/r/02-changes/CHG27/anything.test.ts', [[true, 'w']]), totals(2, 2, 0, 0, 0)), { kind: 'releases' });
  assert.deepEqual(ver.result.releases.map((x) => x.release).sort(), ['0/0/1/rc.0', 'CHG27'], 'a version folder and a Change folder are labelled by name');
  assert.match(script, /find 02-changes 03-changes -type f/, 'the changes scope is the whole changes folder');
  assert.match(script, /find 02-releases -type f/, 'the releases scope is the whole releases folder');
  assert.doesNotMatch(script, /-path '\*\/(gaps|blocks)\/\*'/, 'the scope is not sorted by gaps or blocks');
  // No Case at all is a stated empty list, not an error.
  const none = run(doc('', totals(0, 0, 0, 0, 0)));
  assert.equal(none.status, 0, 'no Cases is a stated empty list, not an error');
  assert.deepEqual(none.result.changes, []);
  assert.equal(none.result.outcome, 'PASS');
  // An empty scope is established by the workflow from the folders, never inferred from silence.
  for (const kind of ['changes', 'releases']) {
    const e = run('', { kind, files: '0' });
    assert.equal(e.status, 0, kind + ': a scope with no Case file is not an error');
    assert.equal(e.result.outcome, 'PASS', kind + ': empty is PASS, stated');
    assert.deepEqual(e.result[kind], [], kind + ': the list is empty');
    assert.ok(e.summary.includes('no Case'), kind + ': the summary says it in words');
  }
  const noReport = (name, r) => { assert.notEqual(r.status, 0, name + ' is not success'); assert.equal(r.result.outcome, 'ERROR', name + ' is ERROR'); };
  noReport('files in scope but nothing printed (exit 0)', run('', { files: '3' }));
  noReport('files in scope but only a prose message (exit 0)', run('no test files found\n', { files: '3' }));
  assert.equal(run('', { has: 'false', files: '0' }).result.outcome, 'UNKNOWN', 'a missing script is still UNKNOWN, even with an empty scope');
  const scope = readFileSync(new URL('../scripts/planned-check.sh', dir), 'utf8');
  assert.ok((scope.match(/scope_files=\$\(find /g) ?? []).length === 2, 'both rows count the Case files of their folder');
  const missing = run('', { has: 'false' });
  assert.equal(missing.status, 0, 'a package without the script does not fail the job');
  assert.equal(missing.result.outcome, 'UNKNOWN', 'a missing script is UNKNOWN');
  // ERROR, never PASS: a report that cannot be trusted. Each fails the job and says ERROR in both readers.
  const errors = (name, r) => {
    assert.notEqual(r.status, 0, name + ' fails the job');
    assert.equal(r.result.outcome, 'ERROR', name + ': the machine outcome is ERROR');
    assert.ok(r.summary.includes('ERROR'), name + ': the human summary says the same');
  };
  const good1 = [[true, 'x']];
  errors('a run that did not report', run('Could not find x\n', { rc: '7' }));
  errors('a report with no closing element', run(doc(file('/r/02-changes/CHG12/gaps/G.case.test.ts', good1), totals(1, 1, 0, 0, 0)).replace('</testsuites>', ''), {}));
  errors('a report missing a total', run(doc(file('/r/02-changes/CHG12/gaps/G.case.test.ts', good1), totals(1, 1, 0, 0, 0).replace(/.*todo.*\n?/, ''))));
  errors('Cases that do not add up to the runner total (a Case the report left out)', one(good1, totals(2, 2, 0, 0, 0)));
  errors('a runner total of Cases above the Cases the report lists', one(good1, totals(2, 1, 0, 0, 0)));
  errors('counts that disagree on a failure', one(good1, totals(1, 0, 1, 0, 0)));
  errors('a nonzero exit although no Case failed', one(good1, totals(1, 1, 0, 0, 0), { rc: '1' }));
  errors('an exit code 2 (the script could not tell)', one(good1, totals(1, 1, 0, 0, 0), { rc: '2' }));
  errors('a failing Case with a zero exit', one([[false, 'x']], totals(1, 0, 1, 0, 0), { rc: '0' }));
  errors('a failing Case with an exit other than 1', one([[false, 'x']], totals(1, 0, 1, 0, 0), { rc: '7' }));
  assert.equal(one([[false, 'x']], totals(1, 0, 0, 0, 0, 1), { rc: '1' }).result.outcome, 'FAIL', 'a cancelled Case is counted with the failed ones and reconciles');
});

test('GAP1: identify says what it decided, and a no-change is told apart from a change', () => {
  const block = cut(hosts, 'verified=$(git rev-parse HEAD)', '\n\n  prepare-hosts');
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
    // engineering/CHG73: the impact is decided from the confs of main (a fixture main-checkout beside the delivery), never from the delivery.
    const mc = join(repo, 'main-checkout');
    spawnSync('mkdir', ['-p', join(mc, '.github/scripts'), join(mc, '.github/.kaal/config'), join(mc, 'packages/kaal-hosts/.kaal/config')]);
    copyFileSync(new URL('../../../../../.github/scripts/impact.sh', import.meta.url).pathname, join(mc, '.github/scripts/impact.sh'));
    writeFileSync(join(mc, '.github/.kaal/config/hosts.conf'), 'workflow = .github/workflows/kaal-hosts.yml\n');
    writeFileSync(join(mc, 'packages/kaal-hosts/.kaal/config/hosts.conf'), 'change = packages/kaal-hosts/02-changes\n');
    const r = spawnSync('bash', ['-e', '-c', block], { cwd: repo, env: { ...process.env, RUNNER_TEMP: repo, BASE_SHA: base, HEAD_SHA: head, GITHUB_OUTPUT: join(repo, 'out'), GITHUB_STEP_SUMMARY: join(repo, 'sum') }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const o = outputs(readFileSync(join(repo, 'out'), 'utf8'));
    return { o, decision: JSON.parse(o.decision), summary: readFileSync(join(repo, 'sum'), 'utf8') };
  };
  const none = decide('docs/x.md');
  assert.equal(none.o.changed, 'false');
  assert.equal(none.decision.changed, false);
  assert.deepEqual(none.decision.files, []);
  assert.ok(none.decision.watched.length > 0, 'when nothing matched, the watched paths are named');
  assert.ok(none.decision.rows.length >= 6 && none.decision.rows.filter((r) => r.name !== 'identify hosts impact').every((r) => r.runs === false && r.reason.length > 0), 'every row but the identify row (which always runs) is listed as skipped, with a reason');
  assert.ok(none.summary.includes(none.decision.watched[0]) && /skipped/.test(none.summary), 'the summary says so in words');
  assert.deepEqual(none.decision.changes, [], 'a pull request that carries no Change says so');
  const some = decide('packages/kaal-hosts/x.ts');
  assert.equal(some.decision.changed, true);
  assert.deepEqual(some.decision.files, ['packages/kaal-hosts/x.ts']);
  assert.ok(some.decision.rows.every((r) => r.runs === true), 'every row is listed as running (the identify row always runs)');
  assert.ok(some.summary.includes('packages/kaal-hosts/x.ts'), 'the summary lists the matched files');
  assert.deepEqual(some.decision.changes, [], 'a pull request with only source files carries no Change');
  assert.ok(some.summary.includes('Carries no Change'), 'the summary says so in words');
  spawnSync('mkdir', ['-p', join(repo, 'packages/kaal-hosts/02-changes/CHG27')]);
  writeFileSync(join(repo, 'packages/kaal-hosts/02-changes/CHG27/plan.md'), '# PLAN - rename on a locked file\n');
  const carried = decide('packages/kaal-hosts/02-changes/CHG27/gaps-note.md');
  assert.deepEqual(carried.decision.changes, [{ id: 'CHG27', title: 'PLAN - rename on a locked file' }], 'the Change the pull request carries is named, with its title');
  assert.ok(carried.summary.includes('CHG27') && carried.summary.includes('rename on a locked file'), 'the summary names it in words');
  assert.deepEqual(some.decision.rows.map((r) => r.name), none.decision.rows.map((r) => r.name), 'the same rows, named as the jobs are named');
  assert.ok(some.decision.rows.some((r) => r.name === 'open hosts changes') && some.decision.rows.some((r) => r.name === 'open hosts releases'), 'the planned rows are part of the decision');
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
