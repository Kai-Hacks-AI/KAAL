// Fixture of CHG59: the real plans-facts.sh against throwaway trees (nothing is faked: the reader only reads files).
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export const repo = new URL('../../../../../', import.meta.url).pathname;
export const script = join(repo, 'engineering/13-source/github/scripts/plans-facts.sh');

export const world = (files: Record<string, string>) => {
  const r = mkdtempSync(join(tmpdir(), 'chg59-'));
  for (const [k, v] of Object.entries(files)) { mkdirSync(dirname(join(r, k)), { recursive: true }); writeFileSync(join(r, k), v); }
  return r;
};
const listing = (d: string, base = d): string[] => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? listing(p, base) : [p.slice(base.length + 1) + ':' + readFileSync(p, 'utf8')]; }).sort();
export const snapshot = (r: string) => listing(r);

export const run = (r: string, args: string[]) => {
  const summary = join(r, '..', 'summary-' + Math.random().toString(36).slice(2) + '.md'); writeFileSync(summary, '');
  const a = args;
  const s = spawnSync('bash', [script, r, ...a], { encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: summary } });
  return { code: s.status, out: s.stdout, err: s.stderr, summary: readFileSync(summary, 'utf8') };
};
export const changed = (r: string, paths: string[]) => { const f = join(r, '..', 'changed-' + Math.random().toString(36).slice(2) + '.txt'); writeFileSync(f, paths.join('\n') + (paths.length ? '\n' : '')); return f; };

const fm = (id: string, guid: string) => `---\nid: ${id}\nguid: ${guid}\n---\n\n# ${id}\n`;
export const plan = (scope: string, name: string, opts: { id?: string; guid?: string; cases?: string[]; blocks?: Record<string, string>; frontmatter?: boolean } = {}) => ({
  [`${scope}/02-plans/${name}/plan.md`]: (opts.frontmatter === false ? `# ${name}\n` : fm(opts.id ?? name, opts.guid ?? '11111111-1111-4111-8111-111111111111')) + (opts.cases ?? []).map((c) => `\n[Case](${c})\n`).join(''),
  ...Object.fromEntries(Object.entries(opts.blocks ?? {}).map(([b, h]) => [`${scope}/02-plans/${name}/blocks/${b}.md`, `---\nid: ${b}\n---\n\n# ${h}\n`])),
});
