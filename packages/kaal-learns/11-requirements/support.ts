import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

// The one binding of the requirement Cases to the architecture: how the check is called.
// It is the only place that changes if the architecture changes; the Cases test through the public interface.
const entry = join(import.meta.dirname, '..', '13-source', 'skill', 'scripts', 'kaal-learns.ts');

// The check reports facts, never a verdict: judging them (GREEN, RED, UNKNOWN) is for CONTROLS.
export type Fact = { code: string; file?: string };
export type Report = { records: number; facts: Fact[]; status: number | null };
export const codes = (r: Report, file?: string): string[] => r.facts.filter((f) => !file || f.file?.endsWith(file)).map((f) => f.code);

// `kaal-learns check <package-dir> --json` prints { records, facts: [{ code, file }] } and exits 0 when it reported, 2 on tool failure.
export function check(dir: string): Report {
  if (!existsSync(entry)) throw new Error('the check does not exist yet: a missing check fails the Case');
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [entry, 'check', dir, '--json'], { encoding: 'utf8', env });
  return { ...JSON.parse(r.stdout || '{"records":0,"facts":[]}'), status: r.status };
}

export const prefix = { retros: 'RT', research: 'RS', rehearsals: 'RH', reviews: 'RV' } as const;

// A fixture package: files are { path: content }; a record is a markdown file with id and guid.
export function pkg(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'learns-'));
  for (const [f, c] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), c); }
  return root;
}
export const record = (id: string, guid: string | null = randomUUID()) => `---\nid: ${id}\n${guid ? `guid: ${guid}\n` : ''}---\nA learning.\n`;
export const digest = (content: string) => createHash('sha256').update(content).digest('hex');
export const evalsFile = '{}';
// A run names the retained Skill definition it ran and that file's digest.
export const run = (definition?: string, sum: string = digest(evalsFile)) => JSON.stringify({ agent: 'a', model: 'm', ...(definition ? { definition, digest: sum } : {}) });

export const conforming = (): Record<string, string> => ({
  '20-learnings/retros/RT1.md': record('RT1'),
  '20-learnings/research/RS1.md': record('RS1'),
  '20-learnings/reviews/RV1.md': record('RV1'),
  '20-learnings/rehearsals/RH1/runs/261205-01/run.json': run('13-source/skill/evals/evals.json'),
  '13-source/skill/evals/evals.json': evalsFile,
});
