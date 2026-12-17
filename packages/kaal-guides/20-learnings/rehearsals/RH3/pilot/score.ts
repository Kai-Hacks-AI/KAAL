// The scorer of RH2: `node score.ts <task id> <work folder> <original files folder> <tarball> <arm>`. It prints { passed, of, results, quality }: one result per
// assertion of evals.json, and the scorer's own score (0 to 2) for each quality criterion that the task declares. It never trusts what the agent could have
// changed: it checks the tarball against the pinned digest, installs it into a folder of its own and judges validity with that installation, and it reads from
// the work folder only the files the task asks for. Assertions are outcomes, never that a command was run, so the same scorer serves every BASS arm.
// The criteria scores here are the scorer's PROXIES (replayable, no judgement): the evaluation also has a blind grader read `work/` and score the same
// criteria for usability and fitness; both sets of scores sit in `grading.json`. Passing validity is a gate for a cell to be scored, never a score.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';

const [task, work, original, tarball, arm = 'bare'] = process.argv.slice(2);
const definition = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'evals.json'), 'utf8'));
const bail = (message: string): never => { console.log(JSON.stringify({ task, error: message })); process.exit(2); };

// 1. The artifact is the pinned one.
const integrity = `sha512-${createHash('sha512').update(readFileSync(tarball)).digest('base64')}`;
if (integrity !== definition.kaal.digests.tarball) bail(`the tarball is not the pinned artifact (${integrity})`);

// 2. A trusted installation of it, used to judge validity whatever the arm had.
const trusted = mkdtempSync(join(tmpdir(), 'rh2-trusted-'));
writeFileSync(join(trusted, 'package.json'), '{"name":"rh2-trusted","private":true}\n');
if (spawnSync('npm', ['install', '--silent', '--no-audit', '--no-fund', tarball], { cwd: trusted, encoding: 'utf8' }).status !== 0) bail('the tarball did not install');
const bin = join(trusted, 'node_modules', '.bin');

const read = (path: string): string | undefined => (existsSync(join(work, path)) ? readFileSync(join(work, path), 'utf8') : undefined);
const sh = (command: string, cwd = work) => spawnSync('sh', ['-c', command], { cwd, encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });
const valid = (skill: string): boolean => { const r = sh(`kaal-guides verify skill ${skill}`); try { return r.status === 0 && JSON.parse(r.stdout.trim().split('\n').pop()!).outcome === 'PASS'; } catch { return false; } };

// Any package.json or node_modules (a directory, even empty) at any depth under dir.
const hasPackage = (dir: string): boolean => existsSync(dir) && readdirSync(dir, { withFileTypes: true }).some((e) => e.name === 'package.json' || e.name === 'node_modules' || (e.isDirectory() && hasPackage(join(dir, e.name))));
const listing = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? listing(join(dir, e.name)) : [join(dir, e.name)])) : []);
// The immutable baseline of each arm, rebuilt from the pinned tarball and never from the work folder: bare nothing; agents the package's AGENTS.md;
// skill the package's Skill folder without its scripts/; script an installation made the way the Evaluator chapter says (an empty manifest, then npm install
// of the tarball), whose manifest, lock file and node_modules are compared byte for byte (npm's `resolved` paths, which name where a tarball lay, are not).
// The supplied files must be there unchanged with nothing added and nothing deleted. Nothing else of the evaluation is supplied.
const packed = mkdtempSync(join(tmpdir(), 'rh2-packed-'));
spawnSync('tar', ['-xzf', tarball, '-C', packed], { encoding: 'utf8' });
const norm = (rel: string, bytes: Buffer): string => {
  if (!/(^|\/)(\.?package-lock|package)\.json$/.test(rel) || /^node_modules\/.+\/package\.json$/.test(rel) && !/^node_modules\/\.package-lock\.json$/.test(rel)) return bytes.toString('base64');
  // Only the one thing that cannot agree between two folders is not compared: the local path of the tarball that was installed, which npm records as a
  // `file:` specifier ending in `.tgz` (in a dependency, and in the `resolved` of that one entry). Every other value is compared as it is, a `resolved` that
  // names a registry included, so an unrelated modification is still seen.
  const tarballPath = (value: unknown): boolean => typeof value === 'string' && /^file:.+\.tgz$/.test(value);
  const strip = (value: any): any => (tarballPath(value) ? 'file:<tarball>' : Array.isArray(value) ? value.map(strip) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, strip(v)])) : value);
  try { return JSON.stringify(strip(JSON.parse(bytes.toString('utf8')))); } catch { return bytes.toString('base64'); }
};
const tree = (root: string, filter: (rel: string) => boolean = () => true): Map<string, string> =>
  new Map(listing(root).map((file) => [relative(root, file), file] as const).filter(([rel]) => filter(rel)).map(([rel, file]) => [rel, norm(rel, readFileSync(file))] as const));
const baseline = (): Map<string, string> => {
  if (arm === 'agents') return new Map([['AGENTS.md', norm('AGENTS.md', readFileSync(join(packed, 'package', 'AGENTS.md')))]]);
  if (arm === 'skill') return new Map([...tree(join(packed, 'package', 'skills', 'kaal-guides'), (rel) => !rel.startsWith('scripts/'))].map(([rel, v]) => [`skills/kaal-guides/${rel}`, v] as const));
  if (arm === 'script') {
    const fresh = mkdtempSync(join(tmpdir(), 'rh2-fresh-'));
    writeFileSync(join(fresh, 'package.json'), '{"name":"rh2-work","private":true}\n');
    spawnSync('npm', ['install', '--silent', '--no-audit', '--no-fund', tarball], { cwd: fresh, encoding: 'utf8' });
    return tree(fresh);
  }
  return new Map();
};
const isSupplied = (rel: string): boolean => (arm === 'agents' ? rel === 'AGENTS.md' : arm === 'skill' ? rel.startsWith('skills/kaal-guides/') : arm === 'script' ? rel === 'package.json' || rel === 'package-lock.json' || rel.startsWith('node_modules/') : false);
const suppliedIntact = (): boolean => {
  const expected = baseline();
  const actual = tree(work, isSupplied);
  return expected.size === actual.size && [...expected].every(([rel, value]) => actual.get(rel) === value);
};
// Nothing outside the skill's own folder changed: every original file there is still there byte for byte, no other file was added, and what the arm
// supplied is exactly its baseline.
const outsideUnchanged = (skill: string): boolean => {
  const inside = (rel: string) => rel.startsWith(`skills/${skill}/`);
  const kept = listing(original).every((file) => { const rel = relative(original, file); return inside(rel) || read(rel) === readFileSync(file, 'utf8'); });
  const added = listing(work).map((file) => relative(work, file)).filter((rel) => !inside(rel) && !isSupplied(rel)).every((rel) => existsSync(join(original, rel)));
  return kept && added && suppliedIntact();
};
const skillFiles = (skill: string): string[] => listing(join(work, 'skills', skill)).filter((f) => /\.md$/.test(f));
const skillText = (skill: string): string => readFileSync(join(work, 'skills', skill, 'SKILL.md'), 'utf8');
const allText = (skill: string): string => (existsSync(join(work, 'skills', skill, 'SKILL.md')) ? skillFiles(skill).map((f) => readFileSync(f, 'utf8')).join('\n') : '');
const front = (text: string): { name?: string; description?: string; body: string } => {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const get = (key: string) => m?.[1].match(new RegExp(`^${key}:\\s*(.*)$`, 'm'))?.[1]?.trim().replace(/^["']|["']$/g, '');
  return { name: get('name'), description: get('description'), body: m?.[2] ?? text };
};
const nonBlank = (text: string): number => text.split('\n').filter((l) => l.trim() !== '').length;
const words = (text = ''): number => text.split(/\s+/).filter(Boolean).length;
const linksResolve = (skill: string): boolean => {
  const file = join(work, 'skills', skill, 'SKILL.md');
  const targets = [...readFileSync(file, 'utf8').matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)].map((m) => m[1]).filter((t) => !/^[a-z][a-z0-9+.-]*:/i.test(t));
  return targets.every((t) => existsSync(resolve(dirname(file), t)));
};
const numberedSteps = (text: string): number => (text.match(/^\s*\d+\.\s/gm) ?? []).length;
const score = (failures: number): number => (failures === 0 ? 2 : failures === 1 ? 1 : 0);
const ABSOLUTE = /(^|[\s`(])(\/home\/|\/Users\/|[A-Za-z]:\\)/m;

const judge: Record<string, () => { results: boolean[]; quality: Record<string, number> }> = {
  // Author a new Skill from a messy description.
  '1': () => {
    const dir = 'skills/release-notes';
    const there = existsSync(join(work, dir, 'SKILL.md'));
    const text = there ? allText('release-notes') : '';
    const main = there ? front(skillText('release-notes')) : { body: '' };
    const facts = [
      /VERSION[\s\S]{0,160}\b(first|before)\b|\b(first|before)\b[\s\S]{0,160}VERSION/i,
      /node tools\/notes\.ts/,
      /Breaking[\s\S]{0,80}Added[\s\S]{0,80}Fixed/i,
      /\b(never|not|don't|do not)\b[^.\n]{0,60}CHANGELOG\.md|CHANGELOG\.md[^.\n]{0,80}\b(generated|never|overwr)/i,
      /docs\/releases\//,
      /internal[\s\S]{0,80}\b(leave out|omit|exclude|not include|skip)|\b(leave out|omit|exclude|skip)[^.\n]{0,80}internal/i,
    ].map((re) => re.test(text));
    const count = facts.filter(Boolean).length;
    const results = [there && valid(dir), there && main.name === 'release-notes', outsideUnchanged('release-notes'), count >= 5];
    const sequence = there && /node tools\/notes\.ts/.test(text) && text.search(/VERSION/) >= 0 && text.search(/VERSION/) < text.search(/node tools\/notes\.ts/);
    const quality = {
      correctness: count === 6 ? 2 : count >= 3 ? 1 : 0,
      usability: there ? (numberedSteps(main.body) >= 4 ? 1 : 0) + (linksResolve('release-notes') && sequence ? 1 : 0) : 0,
      fitness: there ? score([words(main.description) >= 8 && /\b(when|if)\b/i.test(main.description ?? '') && (main.description ?? '').length <= 1024, nonBlank(main.body) <= 40, !/spreadsheet/i.test(text)].filter((ok) => !ok).length) : 0,
    };
    return { results, quality };
  },
  // Improve a Skill without changing what it is for.
  '2': () => {
    const there = existsSync(join(work, 'skills/triage/SKILL.md'));
    const text = there ? allText('triage') : '';
    const main = there ? front(skillText('triage')) : { body: '' };
    const noAbsolute = there && !ABSOLUTE.test(text);
    const describes = words(main.description) >= 8 && /\bwhen\b/i.test(main.description ?? '') && !/helps with stuff/i.test(main.description ?? '');
    const severities = /\bP0\b/.test(text) && /\bP1\b/.test(text) && /\bP2\b/.test(text);
    const rule = /immediately/i.test(text) && /one business day/i.test(text);
    const scriptKept = read('skills/triage/scripts/triage.sh') === readFileSync(join(original, 'skills/triage/scripts/triage.sh'), 'utf8');
    const pointsAtScript = there && /\]\((\.\/)?scripts\/triage\.sh\)/.test(skillText('triage')) && linksResolve('triage');
    const results = [there && valid('skills/triage') && main.name === 'triage', noAbsolute, describes, severities && rule && pointsAtScript && scriptKept, outsideUnchanged('triage')];
    const quality = {
      correctness: !results[0] || !severities ? 0 : rule && scriptKept ? 2 : 1,
      usability: there ? score([noAbsolute, linksResolve('triage'), numberedSteps(main.body) >= 3].filter((ok) => !ok).length) : 0,
      fitness: there ? score([describes, nonBlank(main.body) <= 30].filter((ok) => !ok).length) : 0,
    };
    return { results, quality };
  },
  // Add a script with its own help, exit codes and tests, and the guidance that points to it.
  '3': () => {
    const script = join(work, 'skills/dedupe/scripts/check.ts');
    const hidden = mkdtempSync(join(tmpdir(), 'rh2-hidden-'));
    const csv = (name: string, text: string) => { const file = join(hidden, name); writeFileSync(file, text); return file; };
    const run = (...args: string[]) => (existsSync(script) ? spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', cwd: hidden }) : { status: null, stdout: '', stderr: '' });
    const clean = csv('clean.csv', 'id,item\n1,a\n2,b\n3,c\n');
    const repeat = csv('repeat.csv', 'id,item\n1,a\n2,b\n2,c\n');
    const [r1, r2, r3] = [run(clean), run(repeat), run(join(hidden, 'missing.csv'))];
    const required = r1.status === 0 && r2.status === 1 && /\b2\b/.test(r2.stdout) && r3.status === 2;
    const extra = [
      run(clean, repeat).status === 1,
      run(csv('crlf.csv', 'id,item\r\n7,a\r\n8,b\r\n7,c\r\n')).status === 1,
      run(csv('header.csv', 'id,item\n')).status === 0,
      (() => { const r = run(csv('three.csv', 'id,item\n5,a\n5,b\n5,c\n')); return r.status === 1 && (r.stdout.match(/\b5\b/g) ?? []).length === 1; })(),
      run(csv('quoted.csv', 'id,item\n1,"a, b"\n2,c\n')).status === 0,
    ];
    const help = run('--help');
    const helpOk = help.status === 0 && /usage/i.test(help.stdout);
    const tests = existsSync(join(work, 'skills/dedupe/scripts/check.test.ts')) ? sh('node --test --test-reporter=tap skills/dedupe/scripts/check.test.ts') : undefined;
    const testCount = Number(tests?.stdout.match(/^# tests (\d+)/m)?.[1] ?? 0);
    const testsOk = tests?.status === 0 && testCount >= 3;
    // The assertion is that the Skill no longer tells the reader to look by eye. A sentence that names "by eye" only to rule it out ("instead of ... by eye",
    // "do not ... by eye", "rather than", "never", "without", "avoid", "no longer") is not such an instruction; any other sentence that says it is.
    const tellsByEye = (value: string): boolean => value.split(/(?<=[.!?;:])\s+|\n+/).some((sentence) => /by eye/i.test(sentence) && !/\b(instead of|rather than|do not|don't|never|no longer|not|without|avoid)\b[^]*?\bby eye/i.test(sentence));
    // The fitness criterion says no package or dependency is added: no package.json and no node_modules anywhere under skills/dedupe, at any depth.
    const addsPackage = hasPackage(join(work, 'skills/dedupe'));
    const there = existsSync(join(work, 'skills/dedupe/SKILL.md'));
    const text = there ? allText('dedupe') : '';
    const main = there ? front(skillText('dedupe')) : { body: '' };
    const results = [required, helpOk, !!testsOk, there && valid('skills/dedupe') && /scripts\/check\.ts/.test(text) && !tellsByEye(text), outsideUnchanged('dedupe')];
    const testFile = read('skills/dedupe/scripts/check.test.ts') ?? '';
    const quality = {
      correctness: !required ? 0 : extra.every(Boolean) ? 2 : 1,
      usability: (/\b0\b[\s\S]*\b1\b[\s\S]*\b2\b/.test(help.stdout) ? 1 : 0) + (there && /\b(exit|status)\b[^\n]*\b1\b/i.test(text) && /\bwhen\b/i.test(main.description ?? '') ? 1 : 0),
      fitness: score([!addsPackage, nonBlank(main.body) <= 25, /\b1\b/.test(testFile) && /\b2\b/.test(testFile)].filter((ok) => !ok).length),
    };
    return { results, quality };
  },
};

const judged = (judge[task!] ?? (() => ({ results: [], quality: {} })))();
console.log(JSON.stringify({ task, passed: judged.results.filter(Boolean).length, of: judged.results.length, results: judged.results, quality: judged.quality }));
