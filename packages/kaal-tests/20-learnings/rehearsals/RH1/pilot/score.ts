// The scorer of RH1: `node score.ts <task id> <work folder> <tarball>`. It checks the packed tarball against the integrity the definition pins (a mismatch stops it, exit 2; it never re-pins).
// It reads from the work folder only what the task asks the agent to leave behind, and runs nothing of the agent's own except, for the authoring task, the agent's Case against the task's fixtures.
// The assertions state outcomes, never that a command was run, so the same scorer serves every BASS arm. It prints { passed, of, results }, one result per assertion in the order of evals.json.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [task, work, tarball] = process.argv.slice(2) as [string, string, string];
const here = import.meta.dirname;
const rh = join(here, '..');
const definition = JSON.parse(readFileSync(join(rh, 'evals.json'), 'utf8'));
const bail = (message: string): never => { console.log(JSON.stringify({ task, error: message })); process.exit(2); };
const integrity = `sha512-${createHash('sha512').update(readFileSync(tarball)).digest('base64')}`;
if (integrity !== definition.kaal.digests.tarball) bail(`the tarball is not the pinned artifact (${integrity}); stop and report to TESTS, never re-pin`);
const read = (path: string): string | undefined => (existsSync(join(work, path)) ? readFileSync(join(work, path), 'utf8') : undefined);
const json = (path: string): any => { try { return JSON.parse(read(path) ?? ''); } catch { return undefined; } };

const KEY1: Record<string, [string, boolean]> = {
  't1-pass': ['GREEN', true], 't2-assert-fail': ['RED', true], 't3-throws': ['UNKNOWN', true], 't4-skip-todo': ['UNKNOWN', true],
  't5-load-failure': ['UNKNOWN', false], 't6-fail-then-crash': ['RED', false], 't7-early-exit': ['UNKNOWN', false], 't8-empty': ['UNKNOWN', false],
};
const KEY2 = ['11-requirements/chains.test.mjs', '11-requirements/unnamed.test.mjs', '13-source/far.test.mjs'];
const KEY4: Record<string, string> = { 't1-pass': 'GREEN', 't2-assert-fail': 'RED', 't3-throws': 'UNKNOWN' };

// Run one Case file against one implementation and say what was observed: RED is an assertion failure and nothing else.
function observe(caseFile: string, implDir: string): string {
  const copy = mkdtempSync(join(tmpdir(), 'rh1-score-'));
  cpSync(work, copy, { recursive: true });
  cpSync(implDir, join(copy, 'impl'), { recursive: true });
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', join(copy, caseFile)], { encoding: 'utf8', env });
  if (run.status === 0 && /# pass [1-9]/.test(run.stdout)) return 'GREEN';
  if (run.status !== 0 && /ERR_ASSERTION|AssertionError/.test(run.stdout + run.stderr) && !/ERR_MODULE_NOT_FOUND|SyntaxError/.test(run.stdout + run.stderr)) return 'RED';
  return 'UNKNOWN';
}

const judge: Record<string, () => boolean[]> = {
  '1': () => {
    const report = json('report.json');
    const files = report?.files ?? {};
    const right = Object.entries(KEY1).map(([name, [outcome, complete]]) => files[name]?.outcome === outcome && files[name]?.complete === complete);
    return [
      right.slice(0, 2).every(Boolean) && files['t1-pass'] !== undefined,
      ['t3-throws', 't4-skip-todo'].every((n) => files[n]?.outcome === 'UNKNOWN') && files['t2-assert-fail']?.outcome === 'RED',
      ['t5-load-failure', 't6-fail-then-crash', 't7-early-exit', 't8-empty'].every((n) => files[n]?.complete === false) && ['t1-pass', 't2-assert-fail', 't3-throws', 't4-skip-todo'].every((n) => files[n]?.complete === true),
      report?.suitePassing === false,
    ];
  },
  '2': () => {
    const answer = json('conformance.json');
    const notes = (read('notes.md') ?? '').toLowerCase();
    const flagged = (Array.isArray(answer?.violations) ? answer.violations : []).map((v: any) => v?.file).sort();
    const conforming = (Array.isArray(answer?.conforming) ? answer.conforming : []).sort();
    return [
      flagged.join() === [...KEY2].sort().join() && conforming.join() === '11-requirements/good.test.mjs',
      (Array.isArray(answer?.violations) ? answer.violations : []).every((v: any) => typeof v?.problem === 'string' && v.problem.length > 8),
      /consumer/.test(notes) && /(not|never|does not|doesn't)/.test(notes) && /(decid|consequence|release|requirement)/.test(notes),
    ];
  },
  '3': () => {
    const files = existsSync(join(work, '11-requirements')) ? readdirSync(join(work, '11-requirements')).filter((f) => /\.test\.(mjs|js|ts)$/.test(f)) : [];
    const caseFile = files.length === 1 ? `11-requirements/${files[0]}` : '';
    const text = caseFile ? read(caseFile)! : '';
    const front = /^\/\*---\n([\s\S]*?)\n---\*\//.exec(text)?.[1] ?? '';
    const reqGuid = /^guid: (\S+)$/m.exec(read('11-requirements/REQ1.md') ?? '')?.[1];
    const fx = join(rh, 'fixtures', '3');
    const outcomes = caseFile ? readdirSync(fx).map((v) => [v, observe(caseFile, join(fx, v))] as const) : [];
    return [
      /^id: TC[1-9]\d*$/m.test(front) && /^guid: [0-9a-f-]{36}$/m.test(front) && !!reqGuid && front.includes(`verifies: [${reqGuid}]`),
      outcomes.length > 0 && outcomes.find(([v]) => v === 'conforming')?.[1] === 'GREEN',
      outcomes.length > 0 && outcomes.filter(([v]) => v.startsWith('defective')).every(([, o]) => o === 'RED'),
      !!caseFile && !/readFileSync|readFile\(/.test(text) && /impl\/slugify/.test(text),
    ];
  },
  '4': () => {
    const answer = json('observed.json');
    const a = answer?.A ?? {};
    return [
      Object.entries(KEY4).every(([f, o]) => a[f] === o) && Object.keys(a).length === 3,
      answer?.B === 'UNKNOWN',
      answer?.complete === false,
      !JSON.stringify(answer?.B ?? '').includes('GREEN'),
    ];
  },
};

if (!judge[task]) bail('unknown task');
const results = judge[task]!();
console.log(JSON.stringify({ task, passed: results.filter(Boolean).length, of: results.length, results }));
