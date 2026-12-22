import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';

// The release a delivery needs (REQ34). The picked source folder, or a larger repository holding it (`top`), becomes a git
// repository: its commit M holds the content the receipt was packed from, a later commit A carries the delivery, the tag
// <name>@<version> points to M in a bare repository of record, and Engineering's observation of the live tag ruleset names
// that record and that tag. With it in place a Case's delivery passes the release-tag gate, so the gate it is about decides.
// `sourceRevision` belongs in the authorization; `args` are Ship's.
export const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgSign=false', '-c', 'tag.gpgSign=false', ...args], { cwd, encoding: 'utf8' }).trim();

export type Released = { sourceRevision: string; repository: string; remote: string; tagProtection: string; ref: string; args: string[] };

// A folder is released once: a Case that delivers it again gets the same release.
const made = new Map<string, Released>();

export function released(source: string, receipt: { name: string; version: string }, { top = source }: { top?: string } = {}): Released {
  const known = made.get(top);
  if (known) return known;
  const tag = `${receipt.name}@${receipt.version}`;
  git(top, 'init', '-q', '-b', 'main');
  git(top, 'add', '-A');
  git(top, 'commit', '-q', '-m', 'M: the source of the release');
  const sourceRevision = git(top, 'rev-parse', 'HEAD');
  mkdirSync(join(source, '02-releases'), { recursive: true });
  writeFileSync(join(source, '02-releases', 'authorization.md'), 'A carries the authorization and the delivery.\n');
  git(top, 'add', '-A');
  git(top, 'commit', '-q', '-m', 'A: the authorization');
  git(top, 'tag', tag, sourceRevision);
  const remote = join(dirname(top), `${basename(top)}.record.git`);
  git(dirname(top), 'clone', '-q', '--bare', top, remote);
  const ref = `refs/tags/${tag}`;
  const tagProtection = join(dirname(top), `${basename(top)}.tag-protection.json`);
  writeFileSync(tagProtection, JSON.stringify(observation(remote, ref)));
  const release = { sourceRevision, repository: source, remote, tagProtection, ref, args: ['--repository', source, '--remote', remote, '--tag-protection', tagProtection] };
  made.set(top, release);
  return release;
}

// Engineering's observation of the live tag ruleset (CHG35, CHG62, bound to the repository of record by CHG39).
export const observation = (repository: string, covers: string, changes: Record<string, unknown> = {}) => ({
  outcome: 'PASS', repository, rulesetId: 28836930, target: 'tag', enforcement: 'active', covers, rules: ['update', 'deletion', 'non_fast_forward'], bypassActors: [], ...changes,
});

// The package's path inside the repository, as git names it (for a Case that builds a larger repository).
export const within = (top: string, source: string) => relative(top, source).split('\\').join('/');
