// Builds the consumer for arm P and the agent workspaces for arms A and B from the artifact that scripts/build.mjs verified.
// Usage: node scripts/workspace.mjs <work-dir> <run-id> P            arm P: install in a fresh consumer and run the package's own self test three ways
//        node scripts/workspace.mjs <work-dir> <run-id> A|B <task>   arm A or B: a fresh agent workspace with the single prompt of the task (prints its folder)
// Exit: 0 done, 2 UNKNOWN (artifact not verified, install failed, workspace not as allowed), 3 wrong invocation. Install is offline with --ignore-scripts.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const [workArg, runId, arm, taskId] = process.argv.slice(2);
if (!workArg || !runId || !['P', 'A', 'B'].includes(arm ?? '') || (arm !== 'P' && !taskId)) { console.error('usage: node scripts/workspace.mjs <work-dir> <run-id> P | A|B <task>'); process.exit(3); }
const unknown = (why) => { console.error(`UNKNOWN: ${why}`); process.exit(2); };

const artifact = JSON.parse(readFileSync(join(resolve(workArg), 'artifact.json'), 'utf8'));
const pinned = JSON.parse(readFileSync(join(here, 'run-spec.json'), 'utf8')).artifact.tarballIntegrity;
// Rehash the actual tarball against the pinned integrity every time, before any installation. A MATCH recorded earlier by build.mjs is never trusted.
if (!existsSync(artifact.tarball)) unknown(`the tarball ${artifact.tarball} is missing: build it again with scripts/build.mjs`);
const actual = `sha512-${createHash('sha512').update(readFileSync(artifact.tarball)).digest('base64')}`;
if (actual !== pinned) unknown(`the tarball ${artifact.tarball} has integrity ${actual}, not the pinned ${pinned}: nothing to evaluate`);

// No GITHUB or NPM variable and no credential, whatever the caller has. HOME is empty. The scorer and the agent get the same environment.
const scrubbed = (home) => ({ PATH: process.env.PATH ?? '', HOME: home, LANG: 'C.UTF-8', TERM: 'dumb' });
const fresh = (label) => {
  const dir = mkdtempSync(join(tmpdir(), `rh1-${label}-`));
  const home = mkdtempSync(join(tmpdir(), 'rh1-home-'));
  for (const args of [['init', '-y'], ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', artifact.tarball]]) {
    const done = spawnSync('npm', args, { cwd: dir, encoding: 'utf8', env: scrubbed(home) });
    if (done.status !== 0) unknown(`npm ${args[0]} failed in ${dir}\n${done.stderr}`);
  }
  return { dir, home };
};

if (arm === 'P') {
  const { dir, home } = fresh('P');
  const out = join(here, 'runs', runId, 'cells');
  const outcome = { 0: 'PASS', 1: 'FAIL', 2: 'UNKNOWN', 3: 'ERROR' };
  const pinnedCounts = process.platform === 'linux' ? JSON.parse(readFileSync(join(here, 'run-spec.json'), 'utf8')).selfTest.expected : {};
  for (const [name, extra] of [['all', []], ['os', ['--abstraction', 'os']], ['github', ['--abstraction', 'github']]]) {
    const done = spawnSync(process.execPath, [join(dir, 'node_modules/@kaihacksai/kaal-hosts/dist/13-source/bin.js'), 'verify', 'self', ...extra], { cwd: dir, encoding: 'utf8', env: scrubbed(home) });
    mkdirSync(join(out, `P-${name}`), { recursive: true });
    const reported = /^(PASS|FAIL|UNKNOWN) \((\d+) passed, (\d+) failed, (\d+) did not run/m.exec(done.stdout ?? '');
    const counts = reported ? { passed: Number(reported[2]), failed: Number(reported[3]), didNotRun: Number(reported[4]) } : null;
    const want = pinnedCounts[name];
    // A pass is the reported PASS line with the pinned counts, never the exit status alone. Other host: the counts are not pinned, so that part is UNKNOWN.
    const countsMatch = !want || !counts ? 'UNKNOWN' : (counts.passed === want.passed && counts.failed === want.failed && counts.didNotRun === want.didNotRun) ? 'MATCH' : 'MISMATCH';
    const exited = outcome[done.status ?? -1] ?? 'ERROR';
    const judged = exited !== 'PASS' ? exited : reported?.[1] !== 'PASS' ? 'UNKNOWN' : countsMatch === 'MATCH' ? 'PASS' : countsMatch === 'MISMATCH' ? 'FAIL' : 'UNKNOWN';
    const record = { arm: 'P', cell: name, command: `kaal-hosts verify self ${extra.join(' ')}`.trim(), exitStatus: done.status, reported: reported ? reported[1] : null, counts, pinnedCounts: want ?? null, countsMatch, outcome: judged, stdout: done.stdout, stderr: done.stderr, node: process.version, consumer: dir };
    writeFileSync(join(out, `P-${name}`, 'score.json'), JSON.stringify(record, null, 2));
    console.log(`P-${name}: exit ${done.status} ${record.outcome}`);
  }
} else {
  const evals = JSON.parse(readFileSync(join(here, 'evals.json'), 'utf8'));
  const task = evals.tasks.find((t) => t.id === taskId);
  if (!task) unknown(`no task ${taskId}; the tasks are ${evals.tasks.map((t) => t.id).join(', ')}`);
  const { dir } = fresh(`${arm}-${taskId}`);
  const pkg = 'node_modules/@kaihacksai/kaal-hosts';
  writeFileSync(join(dir, 'AGENTS.md'), arm === 'A'
    ? '# Workspace\n\nThis folder is a consumer. The package `@kaihacksai/kaal-hosts` is installed in `node_modules`.\n'
    : `# Workspace\n\nThis folder is a consumer. The package \`@kaihacksai/kaal-hosts\` is installed in \`node_modules\`. Read its own guidance first: \`${pkg}/AGENTS.md\` and \`${pkg}/README.md\`.\n`);
  writeFileSync(join(dir, 'prompt.md'), `${task.prompt}\n`);
  if (taskId === 'append') writeFileSync(join(dir, 'notes.txt'), 'first line\r\nsecond line\r\n');
  // The allowed contents, checked before the agent starts: nothing of the scorer's reaches the workspace.
  const allowed = new Set(['AGENTS.md', 'prompt.md', 'package.json', 'package-lock.json', 'node_modules', ...(taskId === 'append' ? ['notes.txt'] : [])]);
  const extra = readdirSync(dir).filter((n) => !allowed.has(n));
  const leaked = [];
  const walk = (p) => { for (const e of readdirSync(p, { withFileTypes: true })) { if (/^(evals|run-spec)\.json$/.test(e.name) || e.name === 'assertions.json') leaked.push(join(p, e.name)); if (e.isDirectory()) walk(join(p, e.name)); } };
  walk(dir);
  if (extra.length || leaked.length) unknown(`the workspace holds more than allowed: ${[...extra, ...leaked].join(', ')}`);
  console.log(`workspace: ${dir}\nprompt: ${join(dir, 'prompt.md')}\nchecked: only ${[...allowed].join(', ')}; no evals.json, run-spec.json or assertions anywhere in it`);
}
