import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';

// The one binding of the requirement Cases to the architecture: how the check is called.
// It is the only place that changes if the architecture changes; the Cases test through the public interface.
const entry = join(import.meta.dirname, '..', '13-source', 'skill', 'scripts', 'kaal-learns.ts');

export type Verdict = { verdict: 'GREEN' | 'RED' | 'UNKNOWN'; findings: { file: string; reason: string }[]; status: number | null };

// `kaal-learns check <package-dir> --json` prints { verdict, findings } and exits 0 GREEN, 1 RED or UNKNOWN, 2 tool failure.
export function check(dir: string): Verdict {
  if (!existsSync(entry)) throw new Error('the check does not exist yet: a missing check is RED, never a verdict');
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [entry, 'check', dir, '--json'], { encoding: 'utf8', env });
  return { ...JSON.parse(r.stdout || '{"verdict":"UNKNOWN","findings":[]}'), status: r.status };
}

export const prefix = { retros: 'RT', research: 'RS', rehearsals: 'RH', reviews: 'RV' } as const;

// A fixture package: files are { path: content }; a record is a markdown file with id and guid.
export function pkg(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'learns-'));
  for (const [f, c] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), c); }
  return root;
}
export const record = (id: string, guid: string | null = randomUUID()) => `---\nid: ${id}\n${guid ? `guid: ${guid}\n` : ''}---\nA learning.\n`;
export const run = (definition?: string) => JSON.stringify({ agent: 'a', model: 'm', ...(definition ? { definition } : {}) });

export const conforming = (): Record<string, string> => ({
  '20-learnings/retros/RT1.md': record('RT1'),
  '20-learnings/research/RS1.md': record('RS1'),
  '20-learnings/reviews/RV1.md': record('RV1'),
  '20-learnings/rehearsals/RH1/runs/261205-01/run.json': run('13-source/skill/evals/evals.json'),
  '13-source/skill/evals/evals.json': '{}',
});
