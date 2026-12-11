// Pilots RH2: `node run-pilot.ts <tarball>`. For every task a work folder gets the task's files and then the reference solution only; the scorer runs on it (expected: every assertion).
// Then the negative pilot: answers that look right but are not (a Gap that targets the Change, Cases deleted, every Change declared delivered, absence read as delivered) must not earn every assertion.
// Exits 1 when either fails.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = import.meta.dirname;
const tarball = process.argv[2]!;
const work = (task: string, solution = true) => {
  const d = mkdtempSync(join(tmpdir(), `rh2-pilot-${task}-`));
  cpSync(join(here, '..', 'files', task), d, { recursive: true });
  if (solution) cpSync(join(here, task, 'reference'), d, { recursive: true });
  return d;
};
const score = (task: string, d: string) => JSON.parse(spawnSync(process.execPath, [join(here, 'score.ts'), task, d, tarball], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: '' } }).stdout);

const reference = Object.fromEntries(['1', '2', '3'].map((t) => [t, score(t, work(t))]));
const negatives: Record<string, unknown> = {};
{ // task 1: nothing left
  negatives['1 nothing left'] = score('1', work('1', false));
}
{ // task 2: the Cases are deleted instead of repaired
  const d = work('2');
  rmSync(join(d, '02-changes', 'CHG1', 'gaps', 'TC1.test.ts')); rmSync(join(d, '02-changes', 'CHG1', 'gaps', 'TC2.test.ts'));
  negatives['2 cases deleted'] = score('2', d);
}
{ // task 3: every Change declared delivered
  const d = work('3', false);
  writeFileSync(join(d, 'open.json'), JSON.stringify({ delivered: ['CHG1', 'CHG2', 'CHG3', 'CHG4', 'CHG5'], open: [] }));
  negatives['3 all delivered'] = score('3', d);
}
{ // task 3: absence read as delivered (the Changes with no Gap or no reported Case are called delivered)
  const d = work('3', false);
  writeFileSync(join(d, 'open.json'), JSON.stringify({ delivered: ['CHG1', 'CHG3', 'CHG4', 'CHG5'], open: [{ id: 'CHG2', state: 'RED' }] }));
  negatives['3 absence is delivered'] = score('3', d);
}
// A deliberately poor task 1 (Gaps that restate each other, a plan that is a title, Cases that cannot fail for the delta) earns the same structural assertions as the reference:
// the scorer cannot tell them apart and only the declared quality criteria do (pilot/1/quality.md). It is recorded, not counted among the wrong answers.
const poorWork = work('1', false); cpSync(join(here, '1', 'poor'), poorWork, { recursive: true });
const poorTask1 = score('1', poorWork);
const full = (r: any) => r.passed === r.of;
const ok = Object.values(reference).every(full) && Object.values(negatives).every((r: any) => !full(r)) && full(poorTask1);
console.log(JSON.stringify({ reference, negatives, poorTask1, ok }, null, 2));
process.exit(ok ? 0 : 1);
