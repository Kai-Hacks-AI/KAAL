import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Outcome } from './content.ts';

// Verifies the correspondence between a release tag and an expected source commit M, and nothing else (REQ36). It reads;
// it creates no tag, takes no authorization and decides nothing about whether M was authorized or publication may proceed.
// Authority is stated, never inferred: PASS and FAIL need a successful read of the repository of record the caller names
// (--remote: a configured remote, a URL or a path), through `git ls-remote`, which also answers for a clone that has not
// fetched the tag. Without it, or when the read fails, the answer is UNKNOWN whatever the local clone holds. HOSTS offers no
// git read of remote tags today (its git reads a local revision), so git is read directly, as `bind` does.
const git = (cwd: string | undefined, ...args: string[]) =>
  spawnSync('git', cwd ? ['-C', cwd, ...args] : args, { encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });

const COMMIT = /^[0-9a-f]{40}([0-9a-f]{24})?$/i;

type Input = { repository: string; tag: string; commit: string; remote?: string };

function parse(args: string[]): Input {
  const positional: string[] = [];
  const named: Record<string, string> = {};
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === '--commit' || arg === '--remote') {
      const value = args[++index];
      if (value === undefined || value.startsWith('--') || arg.slice(2) in named) throw new Error(`${arg} needs one value`);
      named[arg.slice(2)] = value;
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown option ${arg}: verifying a release tag takes only --commit and --remote, and no authorization`);
    } else positional.push(arg);
  }
  if (positional.length !== 2) throw new Error('Verifying a release tag takes <repository> <name@version>');
  if (!named.commit || !COMMIT.test(named.commit)) throw new Error('--commit <M> must be the full commit id of the expected source commit');
  const [repository, tag] = positional;
  // A tag or remote that starts with a dash or holds a pattern character is not a name git should be handed.
  if (tag.startsWith('-') || /[*?[\\\s]/.test(tag)) throw new Error(`${tag} is not a tag name`);
  if (named.remote?.startsWith('-')) throw new Error('--remote must name a repository, not an option');
  return { repository, tag, commit: named.commit.toLowerCase(), remote: named.remote };
}

export const verifyTag = (args: string[]): Outcome => check(parse(args));

function check({ repository, tag, commit, remote }: Input): Outcome {
  const base = { tag, expected: commit };
  const unknown = (reason: string): Outcome => ({ outcome: 'UNKNOWN', detail: { ...base, report: `UNKNOWN: ${reason}` } });
  const path = resolve(repository);
  if (!existsSync(path) || git(path, 'rev-parse', '--git-dir').status !== 0) return unknown(`the repository ${repository} cannot be read`);
  if (!remote) return unknown('no repository of record was named (--remote); a local clone, with or without a remote, is not authority');
  // The remote is read from the repository, so a configured remote name resolves there; a URL or a path stands for itself.
  const listed = git(path, 'ls-remote', '--tags', remote, `refs/tags/${tag}`, `refs/tags/${tag}^{}`);
  if (listed.status !== 0) return unknown(`the repository of record ${remote} cannot be read`);
  const refs = new Map<string, string>();
  for (const line of listed.stdout.split('\n')) {
    const [id, ref] = line.trim().split(/\s+/);
    if (id && ref) refs.set(ref, id.toLowerCase());
  }
  // An annotated tag is a tag object: its peeled line names the commit. A lightweight tag names the commit itself.
  const observed = refs.get(`refs/tags/${tag}^{}`) ?? refs.get(`refs/tags/${tag}`);
  if (!observed) {
    return { outcome: 'FAIL', detail: { ...base, remote, report: `unconfirmed\ntag: the repository of record ${remote} has no tag ${tag}; expected ${commit}` } };
  }
  if (observed !== commit) {
    return { outcome: 'FAIL', detail: { ...base, observed, remote, report: `unconfirmed\ncommit: the tag ${tag} resolves to ${observed}, expected ${commit}` } };
  }
  return { outcome: 'PASS', detail: { ...base, observed, remote, report: `confirmed ${tag}: it resolves to ${commit} in ${remote}. This is correspondence only; it authorizes nothing.` } };
}
