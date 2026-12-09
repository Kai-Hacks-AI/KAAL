// Local git reads (HOSTS CHG21, REQ17): which tags point at a revision, which commit a revision names, and a revision's tree as an archive.
// Reads only: no commit, tag, fetch or push, and no tag name is decided here. Built on `runArgv` (no shell). Erasable TypeScript syntax, Node 24 or later.
import { existsSync, rmSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { HostsError } from './files.ts';
import { runArgv } from './commands.ts';
import type { RunDetail } from './commands.ts';
import type { Done } from './result.ts';

export type GitReason = 'git-not-found' | 'repository-unavailable' | 'revision-unknown' | 'git-failed';
// What an UNKNOWN git result says about why git could not answer. It is data in `detail`, never thrown.
export class GitUnavailable {
  readonly reason: GitReason;
  readonly message: string;
  constructor(reason: GitReason, message: string) { this.reason = reason; this.message = message; }
}
export type GitOptions = { git?: string };

const unavailable = (reason: GitReason, message: string): Done => ({ outcome: 'UNKNOWN', diagnostics: [{ code: reason, message }], detail: new GitUnavailable(reason, message) });
const env = (): Record<string, string | undefined> => ({ ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0' });

function checkInvocation(repo: unknown, revision: unknown): void {
  if (typeof repo !== 'string' || repo === '') throw new HostsError('USAGE', 'a repository folder is required');
  if (typeof revision !== 'string' || revision === '' || revision.startsWith('-') || /[\0\r\n]/.test(revision)) throw new HostsError('USAGE', 'a revision is required and is not an option');
}

type Ran = { done: Done } | { run: RunDetail };
function git(repo: string, args: string[], options: GitOptions): Ran {
  let folder = false;
  try { folder = statSync(repo).isDirectory(); } catch { /* reported below */ }
  const program = options.git ?? 'git';
  const r = runArgv(program, ['-C', repo, ...args], { env: env() });
  if (r.outcome !== 'PASS') return { done: unavailable('git-failed', r.diagnostics[0]?.message ?? 'git could not be run') };
  const run = r.detail as RunDetail;
  if (!run.started) return { done: unavailable('git-not-found', `${program} was not found`) };
  if (!folder) return { done: unavailable('repository-unavailable', `${repo} is not a folder`) };
  if (run.status === 0) return { run };
  const err = run.stderr.toString('utf8');
  if (/not a git repository|dubious ownership|cannot change to|No such file or directory/i.test(err)) return { done: unavailable('repository-unavailable', `${repo} is not a repository git can read`) };
  if (/unknown revision|bad revision|Needed a single revision|not a valid object name|invalid reference|not a tree object|did not match/i.test(err)) return { done: unavailable('revision-unknown', 'the revision names nothing in this repository') };
  return { done: unavailable('git-failed', `git stopped with status ${run.status}: ${err.trim().split('\n')[0] ?? ''}`) };
}

const resolve = (repo: string, revision: string, options: GitOptions): { done: Done } | { commit: string } => {
  const r = git(repo, ['rev-parse', '--verify', '--quiet', '--end-of-options', `${revision}^{commit}`], options);
  if ('done' in r) {
    // `--quiet` makes an unknown revision exit 1 with no message: git ran, the repository is readable, the revision names nothing.
    return r;
  }
  const commit = r.run.stdout.toString('utf8').trim();
  return /^[0-9a-f]{40,64}$/.test(commit) ? { commit } : { done: unavailable('git-failed', 'git did not answer with a commit') };
};

// The commit a revision names (a branch, a tag, a commit, `HEAD`). PASS with `{ commit }`; UNKNOWN when git, the repository or the revision is not available.
export function gitResolve(repo: string, revision: string, options: GitOptions = {}): Done {
  checkInvocation(repo, revision);
  const r = resolve(repo, revision, options);
  if ('done' in r) return fixRevision(r.done, repo, options);
  return { outcome: 'PASS', diagnostics: [], detail: { commit: r.commit } };
}
// With `--quiet`, git exits 1 and says nothing for an unknown revision, which `git()` reports as a failure with no message; tell it apart from an unreadable repository.
function fixRevision(done: Done, repo: string, options: GitOptions): Done {
  const reason = (done.detail as GitUnavailable | undefined)?.reason;
  if (reason !== 'git-failed') return done;
  const probe = git(repo, ['rev-parse', '--git-dir'], options);
  return 'run' in probe ? unavailable('revision-unknown', 'the revision names no commit in this repository') : probe.done;
}

// The tags that point at the commit a revision names, sorted, with that commit. No tag is PASS with an empty list: that is observed.
export function gitTagsAt(repo: string, revision: string, options: GitOptions = {}): Done {
  checkInvocation(repo, revision);
  const c = resolve(repo, revision, options);
  if ('done' in c) return fixRevision(c.done, repo, options);
  const r = git(repo, ['tag', '--points-at', c.commit], options);
  if ('done' in r) return r.done;
  const tags = r.run.stdout.toString('utf8').split(/\r?\n/).filter((t) => t !== '').sort();
  return { outcome: 'PASS', diagnostics: [], detail: { commit: c.commit, tags } };
}

// Writes the source tree of a revision to a gzip tarball at `file`, without touching the working tree. Files marked `export-ignore` in .gitattributes are left out, as `git archive` does.
// `prefix` (for example `package/`) is put before every path. An existing `file` is FAIL `file-exists` and is not replaced; a missing folder for it is FAIL `folder-absent`.
export function gitExport(repo: string, revision: string, file: string, options: GitOptions & { prefix?: string } = {}): Done {
  checkInvocation(repo, revision);
  if (typeof file !== 'string' || file === '') throw new HostsError('USAGE', 'an archive file is required');
  if (options.prefix !== undefined && (typeof options.prefix !== 'string' || /[\0\r\n]/.test(options.prefix) || options.prefix.startsWith('-'))) throw new HostsError('USAGE', 'a prefix is a path part');
  if (existsSync(file)) return { outcome: 'FAIL', diagnostics: [{ code: 'file-exists', message: `${file} already exists` }] };
  if (!existsSync(dirname(file))) return { outcome: 'FAIL', diagnostics: [{ code: 'folder-absent', message: `${dirname(file)} does not exist` }] };
  const c = resolve(repo, revision, options);
  if ('done' in c) return fixRevision(c.done, repo, options);
  const r = git(repo, ['archive', '--format=tar.gz', ...(options.prefix ? [`--prefix=${options.prefix}`] : []), '-o', file, c.commit], options);
  if ('done' in r) { rmSync(file, { force: true }); return r.done; }
  return { outcome: 'PASS', diagnostics: [], detail: { commit: c.commit, file, size: statSync(file).size } };
}
