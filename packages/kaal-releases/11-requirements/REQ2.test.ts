/*---
id: TC5
guid: 6b774cb1-524f-4edb-8e36-0cb78f1993ce
verifies: [8d754c9f-f459-481b-bf0a-c15ea8f53c5d]
---*/
// Permanent requirement Case: every release of this package follows the convention (the What; no internals). Imports nothing outside node:*.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const root = join(pkg, '02-releases');

function releases(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return releases(p);
    return name === 'release.md' ? [p] : [];
  });
}

test('REQ2: the package declares test:releases', () => {
  const scripts = (JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')) as { scripts?: Record<string, string> }).scripts ?? {};
  assert.ok(scripts['test:releases'], 'package.json declares no test:releases');
});

test('REQ2: every release is an object (id REL<n>, kind, guid, version) kept at its SemVer path, and no build metadata is a folder', () => {
  const found = releases(root);
  assert.ok(found.length > 0, 'the package keeps no release');
  const ids = new Set<string>();
  for (const file of found) {
    const parts = relative(root, join(file, '..')).split(sep);
    const [major, minor, patch, ...pre] = parts;
    assert.match(`${major}.${minor}.${patch}`, /^\d+\.\d+\.\d+$/, `${parts.join('/')} is not major/minor/patch`);
    assert.ok(pre.length <= 1, 'a prerelease is one subfolder');
    assert.ok(!parts.some((p) => p.includes('+')), 'build metadata is never a folder');
    const fm = Object.fromEntries([...(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'))?.[1] ?? '').matchAll(/^([A-Za-z]+):\s*(.*)$/gm)].map((m) => [m[1], m[2].trim()]));
    assert.match(fm.id ?? '', /^REL[1-9]\d*$/, `the id of ${parts.join('/')} is REL<n>`);
    assert.ok(!ids.has(fm.id), `the id ${fm.id} is unique`);
    ids.add(fm.id);
    assert.equal(fm.kind, 'release');
    assert.match(fm.guid ?? '', /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    assert.match(fm.version ?? '', /^\d+\.\d+\.\d+(-[A-Za-z]+\.\d+)?$/, 'the version is a SemVer');
  }
});
