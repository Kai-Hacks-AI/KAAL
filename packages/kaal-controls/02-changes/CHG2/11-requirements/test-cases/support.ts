import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Cases reach the repository by its paths only; a missing record is an assertion failure (RED), not a load error.
export const change = join(import.meta.dirname, '../..');
export const repo = join(change, '..', '..', '..', '..');

export function readJson(path: string): any {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return undefined; }
}

export function sha256(path: string): string | undefined {
  return existsSync(path) ? createHash('sha256').update(readFileSync(path)).digest('hex') : undefined;
}

// Knowledge (requirements, rationale, architectural decisions, learnings) is every Markdown or SVG file and the LICENSE of the retirement scope.
export const isKnowledge = (path: string): boolean => /\.(md|svg)$/.test(path) || path.endsWith('/LICENSE');

// Where a scope file lives after CHG2: legacy package files move to .old, the placement and release-management files stay where they are.
export const destination = (path: string): string =>
  path.startsWith('packages/kaal-controls/') ? path.replace('packages/kaal-controls/', 'packages/kaal-controls.old/') : path;

// The retirement scope: the legacy package (not the CHG folder and the readiness record, which stay), the placement lane, and the two release-management Cases.
const external = [
  'engineering/release-management/00-changes/C131-triggers-baseline-file/T1419.test.mjs',
  'engineering/release-management/00-changes/C134-ratchet-history-adoption/T1523.test.mjs',
  'engineering/release-management/04-controls/CTL1-verify-stages/T540.test.mjs',
];
export const inScope = (path: string): boolean =>
  (path.startsWith('packages/kaal-controls/') && !path.startsWith('packages/kaal-controls/02-changes/') && path !== 'packages/kaal-controls/14-operations/release-readiness.md')
  || path.startsWith('engineering/placement/') || external.includes(path);

// Interim exception: the live CI gates (Branching, Change Isolation, Promotion Source, verify Triggers) import these legacy scripts.
// They stay in place, unchanged, until Engineering retires those gates step by step; that last step deletes them.
export const interim = (path: string): boolean => path.startsWith('packages/kaal-controls/skills/kaal-controls/scripts/');
