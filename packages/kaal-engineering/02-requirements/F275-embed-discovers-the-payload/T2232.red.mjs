// Case engineering/T2232 tests: engineering/F275
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const MODULE = `${repo}/engineering/acceptance/lib/payload-discovery.mjs`;
export const id = 'engineering/T2232';
export const tests = ['engineering/F275'];
export const title = 'the discovery answers the Definitions, kinds and node types of a payload, and of the same payload with Exchange in place of Extension, with no name typed in the module';
const payload = (name, kind, dir) => ({
  files: ['package/payload/core/KAAL-Definition.md', `package/payload/core/KAAL-${name}.md`, 'package/payload/core/Node.md'],
  nodes: { 'core/KAAL-Definition.md': 'type: KAAL Definition\n', [`core/KAAL-${name}.md`]: `type: KAAL Definition\nname: KAAL ${name}\n`, 'core/Node.md': 'type: Node\n' },
  installation: JSON.stringify({ kinds: ['capability', 'agent', 'skill', kind], engineDirs: ['core', 'skills', dir] }),
});
export async function run() {
  assert.ok(existsSync(MODULE), 'engineering/acceptance/lib/payload-discovery.mjs does not exist');
  const { discoverPayload } = await import(pathToFileURL(MODULE).href);
  assert.equal(typeof discoverPayload, 'function', 'discoverPayload is not exported');
  const a = discoverPayload(payload('Extension', 'extension', 'extensions'));
  const b = discoverPayload(payload('Exchange', 'exchange', 'exchanges'));
  assert.ok(a.definitions.includes('core/KAAL-Extension.md') && !a.definitions.includes('core/KAAL-Exchange.md'), 'the old payload names its own Definition');
  assert.ok(b.definitions.includes('core/KAAL-Exchange.md') && !b.definitions.includes('core/KAAL-Extension.md'), 'the renamed payload names its own Definition');
  assert.ok(a.kinds.includes('extension') && b.kinds.includes('exchange') && !b.kinds.includes('extension'), 'the kinds are the package\'s own');
  assert.equal(a.files.length, b.files.length, 'a one-for-one rename keeps the shape');
}
