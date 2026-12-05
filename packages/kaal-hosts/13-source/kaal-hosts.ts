// kaal-hosts: the declaration of a GitHub App and the Publisher identity (HOSTS CHG2). It reads files only: it creates no App,
// reads no key and calls no GitHub endpoint. Erasable TypeScript syntax, Node 24 or later.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';
import { InvalidInvocation, runCommand } from './run-command.ts';

// The closed vocabulary of abilities HOSTS defines. An ability states what an App may do, in no GitHub permission word.
const ABILITIES = ['create-release-tag'];
const FIELDS = ['app', 'name', 'purpose', 'appId', 'abilities', 'logo'];
const defaultDeclarations = fileURLToPath(new URL('./github-apps/', import.meta.url));

type Declaration = { app: string; name: string; purpose: string; appId: number | null; abilities: string[]; logo?: string };

const read = (dir: string, app: string): unknown => {
  const file = join(dir, `${app}.json`);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined;
};

function logoProblem(file: string): string | undefined {
  if (!existsSync(file)) return 'the logo file does not exist';
  const b = readFileSync(file);
  const png = b.length >= 24 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) && b.subarray(12, 16).toString('latin1') === 'IHDR';
  if (!png) return 'the logo is not a PNG';
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  if (w !== h) return `the logo is not square (${w} by ${h})`;
  if (w < 200) return `the logo is smaller than 200 by 200 (${w})`;
  return undefined;
}

export function problems(dir: string, app: string): string[] {
  let d: any;
  try { d = read(dir, app); } catch { return ['the declaration is not valid JSON']; }
  if (d === undefined) return [`no declaration for the App '${app}'`];
  const out: string[] = [];
  if (typeof d !== 'object' || d === null || Array.isArray(d)) return ['the declaration is not an object'];
  for (const k of Object.keys(d)) if (!FIELDS.includes(k)) out.push(`'${k}' is not a declaration field (no GitHub permission words)`);
  if (d.app !== app) out.push('the declared app differs from its file name');
  for (const k of ['name', 'purpose']) if (typeof d[k] !== 'string' || d[k] === '') out.push(`'${k}' is missing`);
  if (d.appId !== null && !(Number.isInteger(d.appId) && d.appId > 0)) out.push("'appId' is neither empty nor a GitHub App id");
  if (!Array.isArray(d.abilities) || d.abilities.length === 0) out.push("'abilities' is empty or missing");
  else for (const a of d.abilities) if (!ABILITIES.includes(a)) out.push(`the ability '${a}' is outside the vocabulary`);
  if (typeof d.appId === 'number') {
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== `${app}.json`)) {
      try { if (JSON.parse(readFileSync(join(dir, f), 'utf8')).appId === d.appId) out.push(`the App id ${d.appId} is shared with ${f}`); } catch { /* another file is not this App's concern */ }
    }
  }
  if (d.logo !== undefined) { const p = logoProblem(join(dir, d.logo)); if (p) out.push(p); }
  if (app === 'publisher') {
    // The Publisher is the one identity that may create release tags: exactly that ability, and a logo of its own.
    if (!Array.isArray(d.abilities) || d.abilities.length !== 1 || d.abilities[0] !== 'create-release-tag') out.push("the Publisher's abilities must be exactly 'create-release-tag'");
    if (d.logo === undefined) out.push('the Publisher must declare its logo');
  }
  return out;
}

const [group, verb, ...rest] = process.argv.slice(2);
const option = (name: string) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : undefined; };
const dir = option('--declarations') ?? defaultDeclarations;

const RUN = { command: 'kaal-hosts run', purpose: 'run a command line in a folder, the same on every OS', usage: 'kaal-hosts run --cwd <folder> -- <command line>', examples: ['kaal-hosts run --cwd . -- node --version'] };
if (group === 'run') {
  const args = [verb, ...rest].filter((a) => a !== undefined);
  if (isHelpRequest(args)) process.stdout.write(helpText(RUN));
  else {
    const at = args.indexOf('--');
    const flags = at >= 0 ? args.slice(0, at) : args;
    const cwdAt = flags.indexOf('--cwd');
    const cwd = cwdAt >= 0 ? flags[cwdAt + 1] : undefined;
    const line = at >= 0 ? args.slice(at + 1).join(' ') : undefined;
    let result;
    if (cwd === undefined || line === undefined || line === '') result = createResult({ tool: 'kaal-hosts run', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message: `usage: ${RUN.usage}` }] });
    else {
      try { result = createResult({ tool: 'kaal-hosts run', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', detail: await runCommand({ commandLine: line, cwd }) }); }
      catch (e) {
        if (!(e instanceof InvalidInvocation)) throw e;
        result = createResult({ tool: 'kaal-hosts run', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'INVALID_INVOCATION', message: e.message }] });
      }
    }
    process.stdout.write(serialize(result) + '\n');
    process.exitCode = exitCodeOf(result);
  }
} else if (group === 'github-app' && verb === 'check' && rest[0]) {
  const found = problems(dir, rest[0]);
  if (found.length === 0) console.log(`verified: ${rest[0]}`);
  else { console.log(`failed: ${rest[0]}`); for (const p of found) console.log(`  ${p}`); process.exitCode = 1; }
} else if (group === 'publisher' && verb === 'identity') {
  const found = problems(dir, 'publisher');
  if (found.length > 0) { console.error(`failed: publisher\n  ${found.join('\n  ')}`); process.exitCode = 1; }
  else {
    const d = read(dir, 'publisher') as Declaration;
    console.log(JSON.stringify({ schema: 'kaal-hosts/publisher-identity@1', app: d.app, name: d.name, appId: d.appId, abilities: d.abilities,
      bypassActor: d.appId === null ? null : { actor_id: d.appId, actor_type: 'Integration', bypass_mode: 'always' } }, null, 2));
  }
} else {
  console.error('usage: kaal-hosts github-app check <app> [--declarations <dir>] | kaal-hosts publisher identity [--declarations <dir>]');
  process.exitCode = 2;
}
