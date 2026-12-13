// Builds the isolated work folder of every cell of this run from the pinned artifact and the task files. It runs no agent and scores nothing.
// No binary goes in git, so the tarball is not kept here: the evaluator builds it itself (PACKAGES Pick and Pack at the pinned source commit), and both of
// its digests are checked against the pin before anything is built. On any difference: stop and report to GUIDES; never re-pin.
// Usage: node prepare.ts <tarball> <output folder>   build the 12 cell folders (<arm>/<task>/<k>/work) after checking every pin
//        node prepare.ts --check                     check the manifest, the pins and the definition digest only
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = new URL('.', import.meta.url).pathname;
const rehearsal = join(here, '..', '..');
const manifest = JSON.parse(readFileSync(join(here, 'manifest.json'), 'utf8'));
const definitionBytes = readFileSync(join(rehearsal, 'evals.json'));
const definition = JSON.parse(definitionBytes.toString('utf8'));
const sri = (bytes: Buffer): string => 'sha512-' + createHash('sha512').update(bytes).digest('base64');
const fail = (message: string): never => { console.error(`FAIL: ${message}`); process.exit(1); };

// 1. Every pin: the definition's digest, the tarball's integrity (rehashed here, never trusted), the definition's own pins, and the cell list.
if (sri(definitionBytes) !== manifest.definition.digest) fail('evals.json differs from the definition digest of the manifest');
if (definition.kaal.digests.tarball !== manifest.digests.tarball || definition.kaal.digests.content !== manifest.digests.content) fail('the manifest does not carry the definition\'s pinned digests');
const arms: string[] = definition.kaal.arms.map((arm: { id: string }) => arm.id);
const tasks: string[] = definition.evals.map((e: { id: unknown }) => String(e.id));
// A cell is <arm>/<task>/ when each runs once (RH3), and <arm>/<task>/<k>/ for every declared repeat: the layout the definition gate reads.
const once = definition.kaal.repeats === 1;
const expected = arms.flatMap((arm) => tasks.flatMap((task) => once ? [`${arm}/${task}`] : Array.from({ length: definition.kaal.repeats }, (_, i) => `${arm}/${task}/${i + 1}`)));
const listed: string[] = manifest.cells.map((cell: { id: string }) => cell.id);
if (JSON.stringify(listed) !== JSON.stringify(expected)) fail(`the manifest lists ${listed.length} cells, the definition asks for ${expected.length}: arms x tasks x repeats, in that order`);
console.log(`pins OK: definition ${manifest.definition.digest.slice(0, 18)}…, tarball ${manifest.digests.tarball.slice(0, 18)}…, ${listed.length} cells`);
if (process.argv[2] === '--check') process.exit(0);

// 2. The cells. What differs between arms is only what the agent is given (RH3.md, the Evaluator chapter; RH2.md for what it repeats).
const tarball = process.argv[2];
const out = process.argv[3];
if (!tarball || !out) fail('give the tarball and a new output folder, or --check');
if (!existsSync(tarball)) fail(`${tarball} does not exist`);
if (sri(readFileSync(tarball)) !== manifest.digests.tarball) fail('the tarball digest is not the pinned one: stop and report to GUIDES, never re-pin');
if (existsSync(out)) fail(`${out} exists; give a new folder`);
const packed = mkdtempSync(join(tmpdir(), 'rh3-prepare-'));
const untar = spawnSync('tar', ['-xzf', tarball, '-C', packed], { encoding: 'utf8' });
if (untar.status !== 0) fail(`tar: ${untar.stderr}`);
const pack = join(packed, 'package');
// The content digest is PACKAGES' own: the digest of the sorted [path, file integrity] list of what Pick selected, which is every file but identity.json.
const listing = (directory: string, prefix = ''): string[] => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? listing(join(directory, entry.name), `${prefix}${entry.name}/`) : [`${prefix}${entry.name}`]));
const content = sri(Buffer.from(JSON.stringify(listing(pack).filter((path) => path !== 'identity.json').sort().map((path) => [path, sri(readFileSync(join(pack, path)))]))));
if (content !== manifest.digests.content) fail('the content digest is not the pinned one: stop and report to GUIDES, never re-pin');
console.log('tarball and content digests both equal the pin');
for (const cell of manifest.cells as { id: string; arm: string; task: string }[]) {
  const work = join(out, cell.id, 'work');
  mkdirSync(work, { recursive: true });
  cpSync(join(rehearsal, 'files', cell.task), work, { recursive: true });
  if (cell.arm === 'agents') cpSync(join(pack, 'AGENTS.md'), join(work, 'AGENTS.md'));
  if (cell.arm === 'skill') cpSync(join(pack, 'skills', 'kaal-guides'), join(work, 'skills', 'kaal-guides'), { recursive: true, filter: (source) => !/\/skills\/kaal-guides\/scripts(\/|$)/.test(source) });
  if (cell.arm === 'script') {
    writeFileSync(join(work, 'package.json'), '{"name":"rh2-work","private":true}\n');
    const install = spawnSync('npm', ['install', '--silent', '--no-audit', '--no-fund', tarball], { cwd: work, encoding: 'utf8' });
    if (install.status !== 0) fail(`npm install in ${cell.id}: ${install.stderr}`);
  }
  writeFileSync(join(out, cell.id, 'prompt.txt'), definition.evals.find((e: { id: unknown }) => String(e.id) === cell.task).prompt + '\n');
}
rmSync(packed, { recursive: true, force: true });
console.log(`built ${manifest.cells.length} cell folders under ${out}; no agent was run and nothing was scored`);
