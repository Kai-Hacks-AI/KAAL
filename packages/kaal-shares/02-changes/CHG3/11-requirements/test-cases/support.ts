import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Cases read the built Skill's eval folder and the repository's rehearsal records. They never reach into another package.
const pkg = join(import.meta.dirname, '..', '..', '..', '..');
function manifest(): any {
  try { return JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')); } catch { return {}; }
}
/** The built Skill folder, `skills/kaal-shares` of the built root (the package folder when installed, its `dist` where Pick prepared the pack), or undefined when nothing is built. */
export function skillDir(): string | undefined {
  const bin = manifest().bin;
  const rel = typeof bin === 'string' ? bin : bin?.['kaal-shares'];
  const root = [pkg, join(pkg, 'dist')].find((r) => typeof rel === 'string' && existsSync(join(r, rel)));
  const dir = root && join(root, 'skills', 'kaal-shares');
  return dir && existsSync(dir) ? dir : undefined;
}
export function evalFiles(): { name: string; text: string }[] {
  const dir = skillDir();
  if (!dir) return [];
  // The evals of the Skill (evals/) and its eval definitions (references/, LASER): both ship, results do not.
  return ['evals', 'references'].map((d) => join(dir, d)).filter((d) => existsSync(d))
    .flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.json')).map((f) => ({ name: f, text: readFileSync(join(d, f), 'utf8') })));
}
export function runSpecs(): any[] {
  const root = join(pkg, '20-learnings', 'rehearsals');
  if (!existsSync(root)) return [];
  return readdirSync(root).map((rh) => join(root, rh, 'run-spec.json')).filter((f) => existsSync(f)).map((f) => JSON.parse(readFileSync(f, 'utf8')));
}
