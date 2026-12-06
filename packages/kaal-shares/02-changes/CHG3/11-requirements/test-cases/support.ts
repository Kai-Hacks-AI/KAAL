import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Cases read the built Skill's eval folder and the repository's rehearsal records. They never reach into another package.
const pkg = join(import.meta.dirname, '..', '..', '..', '..');
function manifest(): any {
  try { return JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')); } catch { return {}; }
}
/** The built Skill folder, or undefined when nothing is built. The tarball root holds `skills/` beside `dist/`; a build output that is itself the root holds it beside the command. */
export function skillDir(): string | undefined {
  const bin = manifest().bin;
  const rel = typeof bin === 'string' ? bin : bin?.['kaal-shares'];
  const command = typeof rel === 'string' ? join(pkg, rel) : undefined;
  if (!command || !existsSync(command)) return undefined;
  return [join(command, '..', '..', 'skills', 'kaal-shares'), join(command, '..', 'skills', 'kaal-shares')].find((c) => existsSync(c));
}
export function evalFiles(): { name: string; text: string }[] {
  const dir = skillDir();
  const evals = dir && join(dir, 'evals');
  if (!evals || !existsSync(evals)) return [];
  return readdirSync(evals).filter((f) => f.endsWith('.json')).map((f) => ({ name: f, text: readFileSync(join(evals, f), 'utf8') }));
}
export function runSpecs(): any[] {
  const root = join(pkg, '20-learnings', 'rehearsals');
  if (!existsSync(root)) return [];
  return readdirSync(root).map((rh) => join(root, rh, 'run-spec.json')).filter((f) => existsSync(f)).map((f) => JSON.parse(readFileSync(f, 'utf8')));
}
