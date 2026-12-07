import { lstatSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createResult, exitCodeOf, serialize } from '@kaihacksai/kaal-shares';

// A package declares itself a KAAL package with the manifest key `kaal`, a plain object (REQ16). The folders directly
// under a directory are read, nothing else: nothing is written, and no list outside the manifests registers a package.
const isDeclaration = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function listPackages(directory) {
  const root = resolve(directory);
  if (!statSync(root, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`Not a directory: ${directory}`);
  const packages = [];
  const malformed = [];
  const unreadable = [];
  for (const entry of readdirSync(root).sort()) {
    const folder = join(root, entry);
    if (!lstatSync(folder).isDirectory()) continue;
    let text;
    try {
      text = readFileSync(join(folder, 'package.json'), 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      unreadable.push(entry);
      continue;
    }
    let manifest;
    try {
      manifest = JSON.parse(text);
    } catch {
      unreadable.push(entry);
      continue;
    }
    if (manifest === null || typeof manifest !== 'object' || Array.isArray(manifest)) {
      unreadable.push(entry);
    } else if (manifest.kaal === undefined) {
      continue;
    } else if (!isDeclaration(manifest.kaal)) {
      malformed.push(entry);
    } else {
      packages.push({ name: typeof manifest.name === 'string' ? manifest.name : null, version: typeof manifest.version === 'string' ? manifest.version : null, folder: entry });
    }
  }
  return { packages, malformed, unreadable };
}

// An established malformed declaration is a FAIL and takes precedence over an unreadable manifest, which is UNKNOWN.
export function list(directory) {
  let result;
  try {
    const detail = listPackages(directory);
    const outcome = detail.malformed.length ? 'FAIL' : detail.unreadable.length ? 'UNKNOWN' : 'PASS';
    result = createResult({ tool: 'kaal-packages', kind: 'deterministic', execution: 'COMPLETED', outcome, detail });
  } catch (error) {
    console.error(`KAAL PACKAGES: ${error.message}`);
    result = createResult({ tool: 'kaal-packages', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'COMMAND_ERROR', message: error.message }] });
  }
  console.log(serialize(result));
  return exitCodeOf(result);
}
