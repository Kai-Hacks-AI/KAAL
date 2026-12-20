import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Outcome } from './content.ts';

// REQ16: a package declares itself a KAAL package with the manifest key `kaal`, an object. Nothing outside the manifest
// registers a package. This only reads. A folder without a manifest is skipped, a manifest that cannot be read leaves
// the listing UNKNOWN, a declaration that is not an object (or a declared package without a name) is a FAIL.
export function list(directory: string): Outcome {
  const root = resolve(directory);
  if (!existsSync(root) || !statSync(root).isDirectory()) throw new Error(`${directory} is not a folder`);
  const packages: { name: string; version: string | null; folder: string }[] = [];
  const malformed: string[] = [];
  const unreadable: string[] = [];
  const folders = readdirSync(root, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  for (const folder of folders) {
    const manifestPath = join(root, folder, 'package.json');
    if (!existsSync(manifestPath)) continue;
    let manifest: any;
    try {
      manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    } catch {
      unreadable.push(`${folder}: the manifest cannot be read`);
      continue;
    }
    if (manifest === null || typeof manifest !== 'object' || Array.isArray(manifest) || manifest.kaal === undefined) continue;
    if (manifest.kaal === null || typeof manifest.kaal !== 'object' || Array.isArray(manifest.kaal)) {
      malformed.push(`${folder}: the kaal declaration must be an object`);
    } else if (typeof manifest.name !== 'string' || !manifest.name) {
      malformed.push(`${folder}: a declared KAAL package has no name`);
    } else {
      packages.push({ name: manifest.name, version: typeof manifest.version === 'string' ? manifest.version : null, folder });
    }
  }
  const outcome = malformed.length ? 'FAIL' : unreadable.length ? 'UNKNOWN' : 'PASS';
  return { outcome, detail: { packages, ...(malformed.length && { malformed }), ...(unreadable.length && { unreadable }) } };
}
