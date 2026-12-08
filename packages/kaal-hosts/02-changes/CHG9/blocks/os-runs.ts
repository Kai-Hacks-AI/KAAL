import { existsSync, readFileSync } from 'node:fs';

// BLK1 evidence: the CI run of each operating system for the promotion commit (CHG9 Amendment 1). HOSTS reads the check runs of one
// commit as GitHub lists them (`{ check_runs: [{ name, head_sha, status, conclusion }] }`). No Observer report, no other package.
export const operatingSystems = ['Linux', 'Windows', 'macOS'] as const;
export type Verdict = 'GREEN' | 'RED' | 'UNKNOWN';

type CheckRun = { id?: unknown; name?: unknown; head_sha?: unknown; status?: unknown; conclusion?: unknown };

// Per operating system, the LATEST run for exactly this commit decides (the highest check run id: a re-run is a new run with a higher id).
// An older success never masks a later failure or a later run that has not completed, and an older failure does not outlive a later success.
// GREEN: the latest run completed and succeeded. RED: it completed and failed. UNKNOWN: there is no run for this commit, the latest has not
// completed or ended another way (cancelled, skipped, timed out), or an entry is malformed (not a run, or no usable id, status or sha).
export function judgeOperatingSystem(runs: unknown[], host: string, revision: string): { verdict: Verdict; reason: string } {
  if (runs.some((run) => typeof run !== 'object' || run === null)) return { verdict: 'UNKNOWN', reason: 'the check runs hold an entry that is not a run' };
  const named = runs.filter((run): run is CheckRun => typeof run === 'object' && run !== null && (run as CheckRun).name === `verify OS (${host})`);
  if (named.some((run) => typeof run.id !== 'number' || !Number.isFinite(run.id) || typeof run.head_sha !== 'string' || typeof run.status !== 'string')) {
    return { verdict: 'UNKNOWN', reason: `an entry of ${host} is malformed` };
  }
  const own = named.filter((run) => run.head_sha === revision);
  if (own.length === 0) return { verdict: 'UNKNOWN', reason: `no run of ${host} for this commit` };
  const latest = own.reduce((a, b) => ((b.id as number) > (a.id as number) ? b : a));
  if (latest.status !== 'completed') return { verdict: 'UNKNOWN', reason: `the latest run of ${host} has not completed` };
  if (latest.conclusion === 'success') return { verdict: 'GREEN', reason: `${host} passed` };
  if (latest.conclusion === 'failure') return { verdict: 'RED', reason: `${host} ran and failed` };
  return { verdict: 'UNKNOWN', reason: `the latest run of ${host} did not finish with a verdict` };
}

// The consumer passes the check runs of the promotion commit in a file (HOSTS_CHG9_BLK1_RUNS) and names the commit
// (HOSTS_CHG9_SOURCE_REVISION). Missing or malformed evidence is UNKNOWN, never GREEN.
export function judgeBlk1(runsPath: string | undefined, revision: string | undefined): { verdict: Verdict; reason: string } {
  if (!revision) return { verdict: 'UNKNOWN', reason: 'no promotion commit was named' };
  if (!runsPath || !existsSync(runsPath)) return { verdict: 'UNKNOWN', reason: 'no check runs were passed in' };
  let runs: unknown[];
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
