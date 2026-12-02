// Case engineering/T1888 tests: engineering/F117
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = process.env.KAAL_T1888_ROOT ?? fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'engineering/T1888';
export const tests = ['engineering/F117'];
export const title = "Hosting's Node is typed KAAL Capability and its type id is the SHA-256 of the exact bytes of Core's KAAL Capability Definition";
// Hosting's Node sits at kaal/ or, after the layout migration (C54), at 13-source/kaal/.
const NODES = ['packages/kaal-hosting/kaal/Hosting.md', 'packages/kaal-hosting/13-source/kaal/Hosting.md'];
export async function run() {
  const found = NODES.filter((p) => existsSync(join(repo, p)));
  assert.equal(found.length, 1, `Hosting's Node is in ${found.length} places: ${found.join(', ')}`);
  const node = readFileSync(join(repo, found[0]), 'utf8');
  const type = node.match(/^type:\r?\n\s+name:\s*(.+?)\r?\n\s+id:\s*([0-9a-f]{64})\s*$/m);
  assert.ok(type, 'Hosting.md has no type with a name and a 64-digit id');
  const definition = readFileSync(join(repo, 'packages/kaal-core/payload/core/KAAL-Capability.md'));
  assert.equal(type[1].trim(), 'KAAL Capability', `Hosting is typed ${type[1].trim()}`);
  assert.equal(type[2], createHash('sha256').update(definition).digest('hex'), "Hosting's type id is not the SHA-256 of Core's KAAL Capability Definition");
}
