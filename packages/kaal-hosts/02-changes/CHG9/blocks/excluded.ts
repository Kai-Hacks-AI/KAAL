// `npm run test:excluded`: every Case that `test:source` leaves out, as one JSON array on standard output: [{ id, title, reason, outcome }] (CHG9 Amendment 4,
// a temporary bridge). The release blocks are run on their own, so their own outcome is shown and a failing one is never hidden by the exclusion:
// exit 0 every excluded Case was skipped (UNKNOWN) or passed, 1 an excluded Case failed, 2 it cannot tell (no summary, or the run did not succeed with no failure to show).
import { spawnSync } from 'node:child_process';
import { releaseBlockPattern, releaseBlockReason } from './release-blocks.ts';

type Excluded = { id: string; title: string; reason: string; outcome: 'skipped' | 'passed' | 'failed' | 'todo' };
const { NODE_TEST_CONTEXT: _context, ...env } = process.env;
const done = spawnSync(process.execPath, ['--test', `--test-name-pattern=${releaseBlockPattern}`, '--test-reporter=tap'], { encoding: 'utf8', env, maxBuffer: 64 * 1024 * 1024 });

const list: Excluded[] = [];
for (const line of (done.stdout ?? '').split(/\r?\n/)) {
  const m = /^(not )?ok \d+ - (BLK\d+): (.*?)(?: # (SKIP|TODO)(?: (.*))?)?$/.exec(line);
  if (!m) continue;
  const outcome = m[1] ? 'failed' : m[4] === 'SKIP' ? 'skipped' : m[4] === 'TODO' ? 'todo' : 'passed';
  list.push({ id: m[2], title: m[3], reason: m[5] ? `${releaseBlockReason}; ${m[5]}` : releaseBlockReason, outcome });
}

const hasSummary = /^# tests \d+$/m.test(done.stdout ?? '');
const failed = list.some((c) => c.outcome === 'failed');
process.stdout.write(`${JSON.stringify(list, null, 2)}\n`);
process.stderr.write(`test:excluded: ${list.length} release block Case(s) left out of test:source (${releaseBlockReason}); a temporary bridge until PLANS defines release blocks\n`);
for (const c of list) process.stderr.write(`  ${c.id}: ${c.title} - ${c.outcome} - ${c.reason}\n`);
process.exitCode = failed ? 1 : !hasSummary || done.error || done.status !== 0 ? 2 : 0;
