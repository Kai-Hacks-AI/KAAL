// Shared by the Cases of engineering/F108: a throwaway Git repository, the observation given as data, and commit facts as the judges of change/C270 are given them.
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';

export const CONTROLS = new URL('../../13-source/controls/', import.meta.url).pathname;
export const entry = (name) => join(CONTROLS, name);
export const git = (repo, ...args) => {
  const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args], { cwd: repo, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};
export function repo() {
  const dir = mkdtempSync(join(tmpdir(), 'f108-'));
  git(dir, 'init', '-q', '-b', 'main');
  return dir;
}
export function put(dir, files) {
  for (const [path, text] of Object.entries(files)) { mkdirSync(join(dir, dirname(path)), { recursive: true }); writeFileSync(join(dir, path), text); }
}
export const commit = (dir, message, files = {}) => { put(dir, files); git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', message); return git(dir, 'rev-parse', 'HEAD'); };
export const caseText = (id, extra = '') => `export const id = '${id}';\nexport const tests = ['pkg/G1'];\n${extra}`;
export const SOURCE = { implementation: ['pkg/lib/'] };

// Commit facts, as in change/C270 F80.
export const verdicts = (o) => Object.fromEntries(Object.entries(o).map(([id, verdict]) => [id, { verdict, digest: 'd:' + id }]));
export const file = (path, status, role, origin = 'own') => ({ path, status, role, origin });
export const facts = ({ id = 'c1', parents = ['p0'], changed = [], before = {}, after } = {}) => ({ id, parents, changed, before: { cases: before }, after: { cases: after ?? before } });
export const adding = (ids, { before = { T1: 'GREEN' }, id = 'c1' } = {}) => facts({
  id, before: verdicts(before), after: verdicts({ ...before, ...Object.fromEntries(ids.map((i) => [i, 'RED'])) }),
  changed: ids.map((i) => file('pkg/00-changes/C9/' + i + '.red.mjs', 'A', 'case')),
});
export const implementing = (before, now, { id = 'c1' } = {}) => facts({ id, before: verdicts(before), after: verdicts(now), changed: [file('pkg/lib/x.mjs', 'M', 'implementation')] });

// Runs the command that gathers the facts. `observed` is { '<sha>': { '<id>': verdict } }; `source` the adopter's declaration, or none.
export function gather(dir, { base, head, observed = {}, source } = {}) {
  const tmp = mkdtempSync(join(tmpdir(), 'f108-in-'));
  const args = [entry('gather-commit-facts.mjs'), '--repo', dir, '--base', base, '--head', head];
  writeFileSync(join(tmp, 'observed.json'), JSON.stringify(observed));
  args.push('--observed', join(tmp, 'observed.json'));
  if (source) { writeFileSync(join(tmp, 'source.json'), JSON.stringify(source)); args.push('--source', join(tmp, 'source.json')); }
  const out = spawnSync(process.execPath, args, { encoding: 'utf8' });
  return { status: out.status, stdout: out.stdout, stderr: out.stderr, facts: out.status === 0 ? JSON.parse(out.stdout) : null };
}
