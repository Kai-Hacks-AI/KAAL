// Shared helpers of the RH2 scripts. Plain Node >=24, node:* only. Repo-only eval tooling: it never ships (BOOTS `files` excludes 20-learnings).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

export const rh = join(import.meta.dirname, '..');
export const bootsRoot = join(rh, '..', '..', '..');
export const packagesRoot = join(bootsRoot, '..', 'kaal-packages');
export const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

export const runDir = (runId) => join(rh, 'runs', runId);
export const workDir = (runId) => process.env.RH2_WORK ?? join(process.env.TMPDIR ?? '/tmp', `rh2-${runId}`);
export const cellDir = (runId, arm, task) => join(runDir(runId), 'cells', `${arm}-${task}`);

export function run(command, args, cwd, { allowFail = false, env } = {}) {
  const r = spawnSync(command, args, { cwd, encoding: 'utf8', env: env ?? process.env, shell: command === 'npm.cmd' });
  if (r.error) throw r.error;
  if (!allowFail && r.status !== 0) throw new Error(`${command} ${args.join(' ')} failed (${r.status}): ${r.stderr || r.stdout}`);
  return { status: r.status, stdout: (r.stdout ?? '').trim(), stderr: (r.stderr ?? '').trim() };
}

export const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

/** The same digest as BOOTS TC23 and SHARES' rehearsal: sorted paths and contents of a folder. */
export function treeDigest(directory) {
  const hash = createHash('sha256');
  const walk = (path) => {
    for (const entry of readdirSync(path, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = join(path, entry.name);
      if (entry.isDirectory()) walk(full); else hash.update(relative(directory, full)).update(readFileSync(full));
    }
  };
  walk(directory);
  return hash.digest('hex');
}

/** path -> content hash of every file of a workspace, node_modules and the agent's report excluded. */
export function snapshot(root) {
  const out = {};
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules') continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (relative(root, full) !== 'report.json') out[relative(root, full)] = createHash('sha256').update(readFileSync(full)).digest('hex');
    }
  };
  walk(root);
  return out;
}

export const writeJson = (path, value) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`); };
export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
export { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, join, dirname, relative };
