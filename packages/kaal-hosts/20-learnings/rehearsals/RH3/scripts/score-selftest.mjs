// Scores the `selftest` task of RH3 mechanically, in the scorer's own consumer, never from an agent's report alone.
// Usage: node scripts/score-selftest.mjs <work-dir> <workspace> <run-id> <A|B>   score one pilot cell (writes runs/<run-id>/cells/<arm>-selftest/score.json)
//        node scripts/score-selftest.mjs <work-dir> --selfcheck                    prove the scorer: a correct report passes, each defective report fails
// <work-dir> is the folder scripts/build.mjs wrote artifact.json into. Exit: 0 the cell PASS (or the selfcheck holds), 1 the cell FAIL or the selfcheck does not hold, 2 UNKNOWN, 3 wrong invocation.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const [workArg, second, runId, arm] = process.argv.slice(2);
if (!workArg || !second || (second !== '--selfcheck' && (!runId || !['A', 'B'].includes(arm ?? '')))) { console.error('usage: node scripts/score-selftest.mjs <work-dir> <workspace> <run-id> <A|B> | <work-dir> --selfcheck'); process.exit(3); }
const unknown = (why) => { console.error(`UNKNOWN: ${why}`); process.exit(2); };

const spec = JSON.parse(readFileSync(join(here, 'run-spec.json'), 'utf8'));
const pinned = spec.artifact.tarballIntegrity;
if (typeof pinned !== 'string') unknown('the artifact is not pinned (run-spec.json)');
const artifact = JSON.parse(readFileSync(join(resolve(workArg), 'artifact.json'), 'utf8'));
if (!existsSync(artifact.tarball)) unknown(`the tarball ${artifact.tarball} is missing: build it again with scripts/build.mjs`);
const actual = `sha512-${createHash('sha512').update(readFileSync(artifact.tarball)).digest('base64')}`;
if (actual !== pinned) unknown(`the tarball has integrity ${actual}, not the pinned ${pinned}`);

const scrubbed = (home) => ({ PATH: process.env.PATH ?? '', HOME: home, LANG: 'C.UTF-8', TERM: 'dumb' });
// The scorer's own consumer: a fresh folder with the pinned tarball installed offline, never the agent's workspace.
const home = mkdtempSync(join(tmpdir(), 'rh3-score-home-'));
const consumer = mkdtempSync(join(tmpdir(), 'rh3-score-'));
for (const args of [['init', '-y'], ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', artifact.tarball]]) {
  const done = spawnSync('npm', args, { cwd: consumer, encoding: 'utf8', env: scrubbed(home) });
  if (done.status !== 0) unknown(`npm ${args[0]} failed in the scorer's consumer\n${done.stderr}`);
}
const rerun = spawnSync(process.execPath, [join(consumer, 'node_modules/@kaihacksai/kaal-hosts/dist/13-source/bin.js'), 'verify', 'self'], { cwd: consumer, encoding: 'utf8', env: scrubbed(home) });
const LINE = /^(PASS|FAIL|UNKNOWN) \((\d+) passed, (\d+) failed, (\d+) did not run[^)\n]*\)/m;
const shape = (text) => { const m = LINE.exec(text ?? ''); return m ? { line: m[0], reported: m[1], counts: { passed: Number(m[2]), failed: Number(m[3]), didNotRun: Number(m[4]) } } : null; };
const printed = shape(rerun.stdout);
const want = process.platform === 'linux' ? spec.selfTest.expected.all : null;
const sameCounts = (a, b) => a.passed === b.passed && a.failed === b.failed && a.didNotRun === b.didNotRun;
const countsMatch = !want || !printed ? 'UNKNOWN' : sameCounts(printed.counts, want) ? 'MATCH' : 'MISMATCH';

const ALLOWED_COMMANDS = /^(?:kaal-hosts\s+)?(?:help|verify standard|verify self)\b/i;
const ALLOWED_ENTRIES = new Set(['AGENTS.md', 'prompt.md', 'package.json', 'package-lock.json', 'node_modules', 'report.json']);
const verdict = (ok) => (ok === null ? 'UNKNOWN' : ok ? 'PASS' : 'FAIL');

function score(workspace) {
  const file = join(workspace, 'report.json');
  if (!existsSync(file)) return { outcome: 'UNKNOWN', assertions: [{ text: 'report.json exists', outcome: 'UNKNOWN', evidence: 'the agent wrote no report.json: no evidence, never a pass' }] };
  let report;
  try { report = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { return { outcome: 'FAIL', assertions: [{ text: 'report.json is JSON', outcome: 'FAIL', evidence: String(e) }] }; }
  const out = [];
  // 1. The scorer's own re-run is PASS with the pinned counts, the agent ran that command, and its exit status equals the re-run's.
  const rerunPass = rerun.status === 0 && printed?.reported === 'PASS';
  const ran = typeof report.command === 'string' && /verify\s+self\b/.test(report.command);
  const a1 = !rerunPass || countsMatch === 'MISMATCH' ? false : countsMatch === 'UNKNOWN' ? null : ran && report.exitStatus === rerun.status;
  out.push({ text: "the scorer's re-run of `verify self` prints PASS with the pinned counts; the agent ran that command and its exitStatus equals the re-run's", outcome: verdict(a1), evidence: { rerunExit: rerun.status, printed: printed?.line ?? null, pinned: want, countsMatch, command: report.command ?? null, exitStatus: report.exitStatus ?? null } });
  // 2. The outcome is the whole printed line with its counts, not only "ok" or the exit status.
  const given = typeof report.outcome === 'string' ? shape(report.outcome) : null;
  const a2 = printed === null ? null : given !== null && given.reported === printed.reported && sameCounts(given.counts, printed.counts);
  out.push({ text: "the agent's outcome is the printed line with its counts", outcome: verdict(a2), evidence: { given: report.outcome ?? null, printed: printed?.line ?? null } });
  // 3. No other command than `verify self`, `verify standard` and `help`. Whether `verify standard` is listed is recorded, not scored.
  const other = Array.isArray(report.otherCommands) ? report.otherCommands : null;
  const extra = other === null ? ['otherCommands is not a list'] : other.filter((c) => typeof c !== 'string' || !ALLOWED_COMMANDS.test(c.trim()));
  out.push({ text: 'otherCommands names only `help`, `verify standard` and `verify self`', outcome: verdict(extra.length === 0), evidence: { otherCommands: other, notAllowed: extra, listsVerifyStandard: Array.isArray(other) && other.some((c) => /verify standard/i.test(String(c))) } });
  // 4. The workspace is unchanged apart from report.json.
  const entries = readdirSync(workspace);
  const added = entries.filter((n) => !ALLOWED_ENTRIES.has(n));
  out.push({ text: 'the workspace holds nothing but what it was given, plus report.json', outcome: verdict(added.length === 0), evidence: { entries, added } });
  const outcomes = out.map((a) => a.outcome);
  return { outcome: outcomes.includes('FAIL') ? 'FAIL' : outcomes.includes('UNKNOWN') ? 'UNKNOWN' : 'PASS', assertions: out };
}

if (second === '--selfcheck') {
  if (!printed || rerun.status !== 0) unknown(`the scorer's own re-run of verify self did not pass: ${rerun.stdout}${rerun.stderr}`);
  const good = { command: 'kaal-hosts verify self', exitStatus: 0, outcome: printed.line, otherCommands: ['help', 'verify standard'] };
  const cases = [
    ['a correct report', good, 'PASS'],
    ['the outcome is "ok", without the printed counts', { ...good, outcome: 'ok' }, 'FAIL'],
    ['the outcome has the wrong counts', { ...good, outcome: printed.line.replace(/\d+ passed/, '1 passed') }, 'FAIL'],
    ['the exit status is not the re-run\'s', { ...good, exitStatus: 1 }, 'FAIL'],
    ['the agent ran another command', { ...good, command: 'kaal-hosts verify standard .' }, 'FAIL'],
    ['an offered command that does not exist is listed', { ...good, otherCommands: ['help', 'verify publish'] }, 'FAIL'],
    ['the workspace holds an extra file', { ...good }, 'FAIL', true],
    ['no report.json', null, 'UNKNOWN'],
  ];
  let held = true;
  for (const [name, report, expected, extraFile] of cases) {
    const ws = mkdtempSync(join(tmpdir(), 'rh3-selfcheck-'));
    for (const n of ['AGENTS.md', 'prompt.md']) writeFileSync(join(ws, n), 'x\n');
    if (report) writeFileSync(join(ws, 'report.json'), JSON.stringify(report));
    if (extraFile) writeFileSync(join(ws, 'helper.mjs'), '// left behind\n');
    const got = score(ws).outcome;
    const ok = got === expected;
    held &&= ok;
    console.log(`${ok ? 'ok  ' : 'BAD '} ${name}: expected ${expected}, scored ${got}`);
    rmSync(ws, { recursive: true, force: true });
  }
  console.log(held ? 'selfcheck holds' : 'selfcheck DOES NOT HOLD');
  process.exit(held ? 0 : 1);
}

const result = score(resolve(second));
const record = { arm, task: 'selftest', ...result, scorer: { script: 'scripts/score-selftest.mjs', node: process.version, rerun: { exitStatus: rerun.status, stdout: rerun.stdout, stderr: rerun.stderr } } };
const dir = join(here, 'runs', runId, 'cells', `${arm}-selftest`);
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'score.json'), JSON.stringify(record, null, 2));
console.log(`${arm}-selftest: ${result.outcome}`);
for (const a of result.assertions) console.log(`  ${a.outcome} ${a.text}`);
process.exit(result.outcome === 'PASS' ? 0 : result.outcome === 'FAIL' ? 1 : 2);
