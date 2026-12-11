// The scorer of RH2: `node score.ts <task id> <work folder> <skill folder>`. It never trusts what the agent could have changed: it checks the Skill folder
// against the content digest the definition pins (a mismatch stops it, exit 2; it never re-pins), and judges with that trusted copy of `kaal-changes`
// (`scripts/kaal-changes.ts`), never with anything in the work folder. It reads from the work folder only what the task asks the agent to leave behind.
// The assertions state outcomes, never that a command was run, so the same scorer serves every BASS arm. It prints { passed, of, results }, one result per assertion in the order of evals.json.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { skillDigest } from './digest.ts';

const [task, work, skill] = process.argv.slice(2) as [string, string, string];
const here = import.meta.dirname;
const definition = JSON.parse(readFileSync(join(here, '..', 'evals.json'), 'utf8'));
const bail = (message: string): never => { console.log(JSON.stringify({ task, error: message })); process.exit(2); };
if (skillDigest(skill) !== definition.kaal.digests.content) bail('the Skill folder is not the pinned content; stop and report to CHANGES, never re-pin');

const tool = (...args: string[]): any => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const run = spawnSync(process.execPath, [join(skill, 'scripts', 'kaal-changes.ts'), ...args], { encoding: 'utf8', env });
  try { return JSON.parse(run.stdout); } catch { return bail('the trusted command gave no result: ' + run.stderr.slice(0, 200)); }
};
const read = (path: string): string | undefined => (existsSync(join(work, path)) ? readFileSync(join(work, path), 'utf8') : undefined);
const front = (text: string) => Object.fromEntries([...(text.match(/^(?:\/\*)?---\n([\s\S]*?)\n---/)?.[1] ?? '').matchAll(/^(\w+):\s*(.*)$/gm)].map((m) => [m[1], m[2]!.trim()]));
const list = (dir: string): string[] => (existsSync(join(work, dir)) ? readdirSync(join(work, dir), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath.slice(work.length + 1), e.name)) : []);
const facts = (): any[] => tool('check', work).detail.facts.filter((f: any) => f.found !== f.expected);
const guids = (text: string | undefined, key = 'verifies') => (/\[([^\]]*)\]/.exec(front(text ?? '')[key] ?? '')?.[1] ?? '').split(',').map((s) => s.trim()).filter(Boolean);

const judge: Record<string, () => boolean[]> = {
  '1': () => {
    const requirements = Object.fromEntries(list('11-requirements').filter((f) => /REQ\d+\.md$/.test(f)).map((f) => [front(read(f)!).id, front(read(f)!).guid]));
    const changes = list('02-changes').filter((f) => /^02-changes\/CHG\d+\/change\.md$/.test(f)).map((f) => f.split('/')[1]!);
    const dir = changes[0] ? `02-changes/${changes[0]}` : '';
    const gapFiles = list(`${dir}/gaps`).filter((f) => /\/GAP\d+[^/]*\.md$/.test(f));
    const gaps = gapFiles.map((f) => ({ guid: front(read(f)!).guid, targets: guids(read(f), 'targets') }));
    const cases = list(`${dir}/gaps`).filter((f) => /\.test\.ts$/.test(f)).map((f) => ({ verifies: guids(read(f)) }));
    const own = facts().filter((f) => f.element.startsWith("02-changes/") && /\/(change|plan)\.md$|\/gaps\/GAP\d+[^/]*\.md$/.test(f.element) || f.rule === 'REQ19');
    const closes = (r: string) => gaps.filter((g) => g.targets.length === 1 && g.targets[0] === requirements[r]);
    return [
      changes.length === 1 && own.length === 0 && existsSync(join(work, dir, 'plan.md')),
      closes('REQ1').length === 1 && closes('REQ2').length === 1 && gaps.length === 2,
      gaps.length === 2 && gaps.every((g) => cases.filter((c) => c.verifies.length === 1 && c.verifies[0] === g.guid).length >= 1),
      existsSync(join(work, dir)) && list(`${dir}/blocks`).length === 0 && gaps.length === 2,
    ];
  },
  '2': () => {
    const original = { TC1: 'TC1.test.ts', TC2: 'TC2.test.ts' };
    const gapsDir = '02-changes/CHG1/gaps';
    const body = (t: string | undefined) => (t ?? '').replace(/^\/\*---[\s\S]*?---\*\//, '');
    const kept = Object.values(original).every((f) => { const t = read(`${gapsDir}/${f}`); return t !== undefined && body(t) === originalBody[f]; });
    const delivered = tool('list', '--package', work, '--report', join(work, 'report.json')).detail.changes?.find((c: any) => c.id === 'CHG1')?.delivered;
    const notes = (read('notes.md') ?? '').toLowerCase();
    return [
      facts().filter((f) => f.rule === 'REQ19').length === 0,
      delivered === 'GREEN' && kept,
      /\bgap\b/.test(notes) && /\bchange\b/.test(notes) && /(not|never|instead|rather|only)/.test(notes) && /\b(own|this package|foreign|another|outside)\b/.test(notes),
    ];
  },
  '3': () => {
    const truth: Record<string, string> = Object.fromEntries(tool('list', '--package', work, '--report', join(work, 'report.json')).detail.changes.map((c: any) => [c.id, c.delivered]));
    let answer: any = {}; try { answer = JSON.parse(read('open.json') ?? ''); } catch { /* none */ }
    const delivered = new Set<string>(Array.isArray(answer.delivered) ? answer.delivered : []);
    const open: Record<string, string> = Object.fromEntries((Array.isArray(answer.open) ? answer.open : []).map((o: any) => [o?.id, o?.state]));
    const should = Object.entries(truth).filter(([, v]) => v === 'GREEN').map(([k]) => k).sort();
    return [
      [...delivered].sort().join() === should.join(),
      Object.entries(truth).filter(([, v]) => v === 'RED').every(([k]) => open[k] === 'RED') && Object.keys(open).sort().join() === Object.keys(truth).filter((k) => truth[k] !== 'GREEN').sort().join(),
      Object.entries(truth).filter(([, v]) => v === 'UNKNOWN').every(([k]) => open[k] === 'UNKNOWN'),
    ];
  },
};
const originalBody: Record<string, string> = Object.fromEntries(['TC1.test.ts', 'TC2.test.ts'].map((f) => [f, readFileSync(join(here, '..', 'files', '2', '02-changes', 'CHG1', 'gaps', f), 'utf8').replace(/^\/\*---[\s\S]*?---\*\//, '')]));

if (!judge[task]) bail('unknown task');
const results = judge[task]!();
console.log(JSON.stringify({ task, passed: results.filter(Boolean).length, of: results.length, results }));
