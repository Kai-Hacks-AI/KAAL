import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const packageRoot = new URL('../../', import.meta.url);
const skip = new Set(['node_modules', 'dist', 'vendor']);

export function classification() {
  return JSON.parse(readFileSync(new URL('11-requirements/suite.json', packageRoot), 'utf8'));
}

export function caseFiles() {
  const root = fileURLToPath(packageRoot);
  const found = [];
  const walk = directory => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.test\.mjs$/.test(entry.name)) found.push(relative(root, path).split('\\').join('/'));
    }
  };
  walk(root);
  return found;
}
