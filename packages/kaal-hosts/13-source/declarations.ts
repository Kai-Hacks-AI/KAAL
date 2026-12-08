// Declarations of GitHub Apps and the checks on them (HOSTS CHG2). It reads files only. Erasable TypeScript syntax, Node 24 or later.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Done } from './result.ts';

// The closed vocabulary of abilities HOSTS defines. An ability states what an App may do, in no GitHub permission word.
const ABILITIES = ['create-release-tag'];
const FIELDS = ['app', 'name', 'purpose', 'appId', 'abilities', 'logo'];
export const defaultDeclarations = fileURLToPath(new URL('./github-apps/', import.meta.url));

export type Declaration = { app: string; name: string; purpose: string; appId: number | null; abilities: string[]; logo?: string };

export const read = (dir: string, app: string): unknown => {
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


// REQ2: verify one declaration. It passes with `verified`, or fails with `failed` and a `declaration-problem` for each thing that is wrong.
export function checkGitHubApp(input: { app: string; declarations?: string }): Done {
  const found = problems(input.declarations ?? defaultDeclarations, input.app);
  return found.length === 0
    ? { outcome: 'PASS', diagnostics: [{ code: 'verified', message: `verified: ${input.app}` }] }
    : { outcome: 'FAIL', diagnostics: [{ code: 'failed', message: `failed: ${input.app}` }, ...found.map((message) => ({ code: 'declaration-problem', message }))] };
}

// REQ3: the identity of the Publisher, the one App that may create release tags. The report is the `detail` of the result.
export function publisherIdentity(input: { declarations?: string } = {}): Done {
  const dir = input.declarations ?? defaultDeclarations;
  const found = problems(dir, 'publisher');
  if (found.length > 0) return { outcome: 'FAIL', diagnostics: [{ code: 'failed', message: 'failed: publisher' }, ...found.map((message) => ({ code: 'declaration-problem', message }))] };
  const d = read(dir, 'publisher') as Declaration;
  const report = { schema: 'kaal-hosts/publisher-identity@1', app: d.app, name: d.name, appId: d.appId, abilities: d.abilities,
    bypassActor: d.appId === null ? null : { actor_id: d.appId, actor_type: 'Integration', bypass_mode: 'always' } };
  // The report states the declaration, so it is complete: an unrecorded App id is reported as null with a diagnostic, and the result passes (REQ3). An operation that needs the id (createReleaseTag) answers UNKNOWN on its own.
  return { outcome: 'PASS', diagnostics: d.appId === null ? [{ code: 'app-id-not-recorded', message: 'the Owner has not recorded the Publisher App id' }] : [], detail: report };
}
