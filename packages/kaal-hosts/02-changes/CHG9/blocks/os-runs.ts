import { existsSync, readFileSync } from 'node:fs';

// BLK1 evidence: the CI run of each operating system for the promotion commit (CHG9 Amendment 1). HOSTS reads the check runs of one
// commit as GitHub lists them (`{ check_runs: [{ name, head_sha, status, conclusion }] }`). No Observer report, no other package.
export const operatingSystems = ['Linux', 'Windows', 'macOS'] as const;
export type Verdict = 'GREEN' | 'RED' | 'UNKNOWN';

type CheckRun = { name?: unknown; head_sha?: unknown; status?: unknown; conclusion?: unknown };

// Per operating system: GREEN when a completed run for exactly this commit succeeded; RED when one completed and failed;
// UNKNOWN when there is no run for this commit, it has not completed, or it ended another way (cancelled, skipped, timed out).
export function judgeOperatingSystem(runs: CheckRun[], host: string, revision: string): { verdict: Verdict; reason: string } {
  const own = runs.filter((run) => run.name === `verify OS (${host})` && run.head_sha === revision);
  if (own.length === 0) return { verdict: 'UNKNOWN', reason: `no run of ${host} for this commit` };
  const done = own.filter((run) => run.status === 'completed');
  if (done.length === 0) return { verdict: 'UNKNOWN', reason: `the run of ${host} has not completed` };
  if (done.some((run) => run.conclusion === 'success')) return { verdict: 'GREEN', reason: `${host} passed` };
  if (done.some((run) => run.conclusion === 'failure')) return { verdict: 'RED', reason: `${host} ran and failed` };
  return { verdict: 'UNKNOWN', reason: `the run of ${host} did not finish with a verdict` };
}

// The consumer passes the check runs of the promotion commit in a file (HOSTS_CHG9_BLK1_RUNS) and names the commit
// (HOSTS_CHG9_SOURCE_REVISION). Missing or malformed evidence is UNKNOWN, never GREEN.
export function judgeBlk1(runsPath: string | undefined, revision: string | undefined): { verdict: Verdict; reason: string } {
  if (!revision) return { verdict: 'UNKNOWN', reason: 'no promotion commit was named' };
  if (!runsPath || !existsSync(runsPath)) return { verdict: 'UNKNOWN', reason: 'no check runs were passed in' };
  let runs: CheckRun[];
  try {
    const parsed = JSON.parse(readFileSync(runsPath, 'utf8'));
    if (!Array.isArray(parsed?.check_runs)) return { verdict: 'UNKNOWN', reason: 'the check runs are malformed' };
    runs = parsed.check_runs;
  } catch {
    return { verdict: 'UNKNOWN', reason: 'the check runs are unreadable' };
  }
  const results = operatingSystems.map((host) => judgeOperatingSystem(runs, host, revision));
  const red = results.find((result) => result.verdict === 'RED');
  if (red) return red;
  const unknown = results.find((result) => result.verdict === 'UNKNOWN');
  if (unknown) return unknown;
  return { verdict: 'GREEN', reason: 'all three operating systems passed for this commit' };
}
