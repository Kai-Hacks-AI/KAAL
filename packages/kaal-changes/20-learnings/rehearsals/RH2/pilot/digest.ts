// `node digest.ts <skill folder>`: the content digest of the Skill the scorer trusts (sha512 over the sorted relative paths and bytes), the value pinned in evals.json as kaal.digests.content.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

export function skillDigest(dir: string): string {
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).filter((e) => e.name !== 'node_modules').flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  const h = createHash('sha512');
  for (const f of walk(dir).sort()) { h.update(relative(dir, f)); h.update('\0'); h.update(readFileSync(f)); h.update('\0'); }
  return `sha512-${h.digest('base64')}`;
}
if (process.argv[1] === import.meta.filename) console.log(skillDigest(process.argv[2]!));
