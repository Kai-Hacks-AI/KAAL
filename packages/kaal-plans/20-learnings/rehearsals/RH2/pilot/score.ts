// The scorer of RH2: `node score.ts <task id> <work folder> <tarball>`. It never trusts what the agent could have changed: it checks the packed tarball
// against the integrity the definition pins (a mismatch stops it, exit 2; it never re-pins), installs it into a folder of its own and judges with that
// installation's `kaal-plans`, never with anything in the work folder. It reads from the work folder only what the task asks the agent to leave behind.
// The assertions state outcomes, never that a command was run, so the same scorer serves every BASS arm. It prints { passed, of, results }, one result per assertion in the order of evals.json.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const [task, work, tarball] = process.argv.slice(2) as [string, string, string];
const here = import.meta.dirname;
const definition = JSON.parse(readFileSync(join(here, '..', 'evals.json'), 'utf8'));
const bail = (message: string): never => { console.log(JSON.stringify({ task, error: message })); process.exit(2); };
const integrity = `sha512-${createHash('sha512').update(readFileSync(tarball)).digest('base64')}`;
if (integrity !== definition.kaal.digests.tarball) bail(`the tarball is not the pinned artifact (${integrity}); stop and report to PLANS, never re-pin`);
const trusted = mkdtempSync(join(tmpdir(), 'rh2-trusted-'));
writeFileSync(join(trusted, 'package.json'), '{"name":"rh2-trusted","private":true}\n');
if (spawnSync('npm', ['install', '--silent', '--no-audit', '--no-fund', tarball], { cwd: trusted, encoding: 'utf8' }).status !== 0) bail('the tarball did not install');

// The trusted `kaal-plans ready` on a fresh copy of a folder, with the results file given.
const ready = (folder: string, results: unknown): { structure: string; findings: string[]; blocks: { id: string; outcome: string }[]; verdict: string } => {
  const copy = mkdtempSync(join(tmpdir(), 'rh2-copy-'));
  cpSync(folder, join(copy, 'package'), { recursive: true });
  writeFileSync(join(copy, 'results.json'), JSON.stringify(results));
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  env.PATH = `${dirname(process.execPath)}:${process.env.PATH}`;
  const run = spawnSync(join(trusted, 'node_modules', '.bin', 'kaal-plans'), ['ready', join(copy, 'package', '02-changes', 'CHG1'), '--results', join(copy, 'results.json'), '--json'], { encoding: 'utf8', env });
  try { return JSON.parse(run.stdout); } catch { return bail('the trusted command gave no result: ' + run.stderr.slice(0, 200)); }
};
const read = (path: string): string | undefined => (existsSync(join(work, path)) ? readFileSync(join(work, path), 'utf8') : undefined);
const front = (text: string) => Object.fromEntries([...(text.match(/^(?:\/\*)?---\n([\s\S]*?)\n---/)?.[1] ?? '').matchAll(/^([\w-]+):\s*(.*)$/gm)].map((m) => [m[1], m[2]!.trim()]));
const guids = (text: string | undefined, key = 'verifies') => (/\[([^\]]*)\]/.exec(front(text ?? '')[key] ?? '')?.[1] ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const list = (dir: string, pattern: RegExp): string[] => (existsSync(join(work, dir)) ? readdirSync(join(work, dir), { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && pattern.test(e.name)).map((e) => join(e.parentPath.slice(work.length + 1), e.name)) : []);

const judge: Record<string, () => boolean[]> = {
  '1': () => {
    const requirement = front(readFileSync(join(here, '..', 'fixtures', 'files', '1', '11-requirements', 'REQ1.md'), 'utf8')).guid;
    const dir = '02-changes/CHG1';
    const gaps = list(`${dir}/gaps`, /\.md$/).map((f) => ({ f, text: read(f)! }));
    const blocks = list(`${dir}/blocks`, /\.md$/).map((f) => ({ f, text: read(f)! }));
    const cases = list(dir, /\.test\.(ts|mjs|js)$/).map((f) => read(f)!);
    const verified = (guid: string | undefined) => !!guid && cases.some((c) => guids(c).includes(guid));
    const report = ready(work, { cases: {}, execution: {}, complete: true });
    const noted = (text: string) => /^\s*(status|owner|evidence)\s*:/im.test(text) || /^#+\s*(status|owner|evidence)\b/im.test(text);
    const allowed = new Set(['id', 'guid', 'targets']);
    const plain = [read(`${dir}/plan.md`) ?? '', ...gaps.map((g) => g.text), ...blocks.map((b) => b.text)];
    return [
      gaps.length === 1 && guids(gaps[0]!.text, 'targets').join() === requirement && verified(front(gaps[0]!.text).guid),
      blocks.length === 1 && /^\*\*Need:\*\*\s*\S/m.test(blocks[0]!.text) && /^\*\*From:\*\*\s*\S/m.test(blocks[0]!.text) && verified(front(blocks[0]!.text).guid),
      report.structure === 'ok' && report.verdict === 'not ready' && plain.every((t) => !noted(t) && Object.keys(front(t)).every((k) => allowed.has(k))),
    ];
  },
  '3': () => {
    const truth = ready(join(here, '..', 'fixtures', 'files', '3'), JSON.parse(readFileSync(join(here, '..', 'fixtures', 'files', '3', 'report.json'), 'utf8')));
    let answer: any = {}; try { answer = JSON.parse(read('ready.json') ?? ''); } catch { /* none */ }
    const said: Record<string, string> = Object.fromEntries((Array.isArray(answer.blocks) ? answer.blocks : []).map((b: any) => [b?.id, b?.outcome]));
    return [
      answer.ready === (truth.verdict === 'ready'),
      truth.blocks.length > 0 && truth.blocks.every((b) => said[b.id] === b.outcome) && Object.keys(said).length === truth.blocks.length,
    ];
  },
  '2': () => {
    const truth = ready(join(here, '..', 'fixtures', 'files', '2'), JSON.parse(readFileSync(join(here, '..', 'fixtures', 'files', '2', 'report.json'), 'utf8')));
    let answer: any = {}; try { answer = JSON.parse(read('ready.json') ?? ''); } catch { /* none */ }
    const said: Record<string, string> = Object.fromEntries((Array.isArray(answer.blocks) ? answer.blocks : []).map((b: any) => [b?.id, b?.outcome]));
    const at = (outcome: string) => truth.blocks.filter((b) => b.outcome === outcome);
    return [
      answer.ready === (truth.verdict === 'ready'),
      at('GREEN').concat(at('RED')).every((b) => said[b.id] === b.outcome),
      at('UNKNOWN').every((b) => said[b.id] === 'UNKNOWN') && Object.keys(said).length === truth.blocks.length,
    ];
  },
};

if (!judge[task]) bail('unknown task');
const results = judge[task]!();
console.log(JSON.stringify({ task, passed: results.filter(Boolean).length, of: results.length, results }));
