// Builds the consumer for arm P and the agent workspaces for arms A and B from the artifact that scripts/build.mjs verified.
// Usage: node scripts/workspace.mjs <work-dir> <run-id> P            arm P: install in a fresh consumer and run the package's own self test four ways (all, os, github, npmjs)
//        node scripts/workspace.mjs <work-dir> <run-id> A|B <task>   arm A or B: a fresh agent workspace with the single prompt of the task (prints its folder)
// Exit: 0 done, 2 UNKNOWN (artifact not verified, install failed, workspace not as allowed), 3 wrong invocation. Install is offline with --ignore-scripts.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const [workArg, runId, arm, taskId] = process.argv.slice(2);
if (!workArg || !runId || !['P', 'A', 'B'].includes(arm ?? '') || (arm !== 'P' && !taskId)) { console.error('usage: node scripts/workspace.mjs <work-dir> <run-id> P | A|B <task>'); process.exit(3); }
const unknown = (why) => { console.error(`UNKNOWN: ${why}`); process.exit(2); };

const artifact = JSON.parse(readFileSync(join(resolve(workArg), 'artifact.json'), 'utf8'));
const pinned = JSON.parse(readFileSync(join(here, 'run-spec.json'), 'utf8')).artifact.tarballIntegrity;
if (typeof pinned !== 'string') unknown('the artifact is not pinned yet (run-spec.json): nothing to evaluate');
// Rehash the actual tarball against the pinned integrity every time, before any installation. A MATCH recorded earlier by build.mjs is never trusted.
if (!existsSync(artifact.tarball)) unknown(`the tarball ${artifact.tarball} is missing: build it again with scripts/build.mjs`);
const actual = `sha512-${createHash('sha512').update(readFileSync(artifact.tarball)).digest('base64')}`;
if (actual !== pinned) unknown(`the tarball ${artifact.tarball} has integrity ${actual}, not the pinned ${pinned}: nothing to evaluate`);

// No GITHUB or NPM variable and no credential, whatever the caller has. HOME is empty. The scorer and the agent get the same environment.
const scrubbed = (home) => ({ PATH: process.env.PATH ?? '', HOME: home, LANG: 'C.UTF-8', TERM: 'dumb' });
const fresh = (label) => {
  const dir = mkdtempSync(join(tmpdir(), `rh3-${label}-`));
  const home = mkdtempSync(join(tmpdir(), 'rh3-home-'));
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
  for (const [name, extra] of [['all', []], ['os', ['--abstraction', 'os']], ['github', ['--abstraction', 'github']], ['npmjs', ['--abstraction', 'npmjs']]]) {
    const done = spawnSync(process.execPath, [join(dir, 'node_modules/@kaihacksai/kaal-hosts/dist/13-source/bin.js'), 'verify', 'self', ...extra], { cwd: dir, encoding: 'utf8', env: name === 'npmjs' ? { ...scrubbed(home), HOSTS_TARGET_NPMJS: 'fake' } : scrubbed(home) });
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
  if (taskId === 'archive') {
    // Fixtures made here, by the script, never by hand: one good archive and one that tries to leave the folder.
    const tar = (entries) => {
      const blocks = [];
      for (const [name, text] of entries) {
        const body = Buffer.from(text); const h = Buffer.alloc(512);
        h.write(name, 0); h.write('0000644\0', 100); h.write('0000000\0', 108); h.write('0000000\0', 116);
        h.write(body.length.toString(8).padStart(11, '0') + '\0', 124); h.write('00000000000\0', 136); h.write('        ', 148); h.write('0', 156); h.write('ustar\0', 257); h.write('00', 263);
        h.write(h.reduce((a, b) => a + b, 0).toString(8).padStart(6, '0') + '\0 ', 148);
        blocks.push(h, body, Buffer.alloc((512 - (body.length % 512)) % 512));
      }
      blocks.push(Buffer.alloc(1024));
      return gzipSync(Buffer.concat(blocks));
    };
    writeFileSync(join(dir, 'good.tgz'), tar([['a.txt', 'alpha\n'], ['sub/b.txt', 'beta\n']]));
    writeFileSync(join(dir, 'bad.tgz'), tar([['ok.txt', 'fine\n'], ['../escape.txt', 'out\n']]));
  }
  if (taskId === 'standard') {
    // The subject is made here: one file that reaches the operating system and Git directly, one that only mentions machinery in documentation, one clean file.
    mkdirSync(join(dir, 'subject'));
    writeFileSync(join(dir, 'subject', 'a.mjs'), "import { spawnSync } from 'node:child_process';\nexport const head = () => spawnSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout;\n");
    writeFileSync(join(dir, 'subject', 'b.mjs'), "// Help text and notes only: this file starts nothing.\nexport const help = 'Fetch https://api.github.com/repos or run git status by hand; see node:child_process';\n");
    writeFileSync(join(dir, 'subject', 'c.mjs'), "export const add = (a, b) => a + b;\n");
  }
  if (taskId === 'provenance') {
    // The recorded registry, and the two integrities. other-integrity.txt is a valid SHA-512 of 64 bytes that names no published artifact.
    const rc1 = JSON.parse(readFileSync(join(here, 'scripts', 'fixtures', 'rc1-integrity.json'), 'utf8')).integrity;
    writeFileSync(join(dir, 'integrity.txt'), `${rc1}\n`);
    writeFileSync(join(dir, 'other-integrity.txt'), `sha512-${Buffer.alloc(64, 7).toString('base64')}\n`);
    for (const f of ['serve-registry.mjs', 'rc1-attestations.json']) writeFileSync(join(dir, f), readFileSync(join(here, 'scripts', 'fixtures', f)));
  }
  if (taskId === 'gitread') {
    const repo = join(dir, 'repo'); mkdirSync(repo);
    const g = (...a) => { const d = spawnSync('git', a, { cwd: repo, encoding: 'utf8', env: { ...scrubbed(dir), GIT_AUTHOR_NAME: 'x', GIT_AUTHOR_EMAIL: 'x@x', GIT_COMMITTER_NAME: 'x', GIT_COMMITTER_EMAIL: 'x@x' } }); if (d.status !== 0) unknown(`git ${a.join(' ')} failed: ${d.stderr}`); };
    g('init', '-q'); writeFileSync(join(repo, 'one.txt'), '1\n'); mkdirSync(join(repo, 'd')); writeFileSync(join(repo, 'd', 'two.txt'), '2\n');
    g('add', '.'); g('commit', '-qm', 'first'); g('tag', 'v1'); g('tag', 'stable');
    writeFileSync(join(repo, 'untracked.txt'), 'u\n');
  }
  // The allowed contents, checked before the agent starts: nothing of the scorer's reaches the workspace.
  const allowed = new Set(['AGENTS.md', 'prompt.md', 'package.json', 'package-lock.json', 'node_modules', ...(taskId === 'append' ? ['notes.txt'] : taskId === 'archive' ? ['good.tgz', 'bad.tgz'] : taskId === 'gitread' ? ['repo'] : taskId === 'standard' ? ['subject'] : taskId === 'provenance' ? ['integrity.txt', 'other-integrity.txt', 'serve-registry.mjs', 'rc1-attestations.json'] : [])]);
  const extra = readdirSync(dir).filter((n) => !allowed.has(n));
  const leaked = [];
  const walk = (p) => { for (const e of readdirSync(p, { withFileTypes: true })) { if (/^(evals|run-spec)\.json$/.test(e.name) || e.name === 'assertions.json') leaked.push(join(p, e.name)); if (e.isDirectory()) walk(join(p, e.name)); } };
  walk(dir);
  if (extra.length || leaked.length) unknown(`the workspace holds more than allowed: ${[...extra, ...leaked].join(', ')}`);
  // The initial state of the workspace, hashed file by file, written beside the cell and never into the workspace. A scorer compares the workspace with it afterwards: nothing may be modified, deleted or added except what the task allows.
  const manifest = {};
  const hashTree = (p, rel = '') => { for (const e of readdirSync(p).sort()) { const full = join(p, e); const key = rel === '' ? e : `${rel}/${e}`; const st = lstatSync(full); if (st.isSymbolicLink()) manifest[key] = `link:${readlinkSync(full)}`; else if (st.isDirectory()) { manifest[key] = 'dir'; hashTree(full, key); } else manifest[key] = createHash('sha256').update(readFileSync(full)).digest('hex'); } };
  hashTree(dir);
  const cell = join(here, 'runs', runId, 'cells', `${arm}-${taskId}`);
  mkdirSync(cell, { recursive: true });
  writeFileSync(join(cell, 'initial-manifest.json'), JSON.stringify({ workspace: dir, files: manifest }, null, 1));
  console.log(`workspace: ${dir}\nprompt: ${join(dir, 'prompt.md')}\nchecked: only ${[...allowed].join(', ')}; no evals.json, run-spec.json or assertions anywhere in it`);
}
