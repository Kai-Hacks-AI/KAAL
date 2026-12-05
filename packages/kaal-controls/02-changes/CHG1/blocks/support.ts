import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// KAAL_CONTROLS_SUPPLIER_ROOT names the folder that holds `packages/`; unset, it is the repository.
const repo = process.env.KAAL_CONTROLS_SUPPLIER_ROOT ?? join(import.meta.dirname, '..', '..', '..', '..', '..');

// A block Case checks the need on the supplier itself, never with CONTROLS' output.
export function supplierText(): string {
  const dir = join(repo, 'packages', 'kaal-shares');
  assert.ok(existsSync(dir), 'SHARES has a package');
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => !f.includes('node_modules') && /\.(ts|js|mjs|json|md)$/.test(f) && !f.includes('02-changes'))
    .map((f) => readFileSync(join(dir, f), 'utf8'))
    .join('\n');
}
