import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Cases reach the repository by its paths only; a missing record is an assertion failure (RED), not a load error.
export const change = join(import.meta.dirname, '..', '..');
export const repo = join(change, '..', '..', '..', '..');

export function readJson(path: string): any {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return undefined; }
}

export function sha256(path: string): string | undefined {
  return existsSync(path) ? createHash('sha256').update(readFileSync(path)).digest('hex') : undefined;
}
