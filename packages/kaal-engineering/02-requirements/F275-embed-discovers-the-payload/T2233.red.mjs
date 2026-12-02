// Case engineering/T2233 tests: engineering/F275
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const MODULE = `${repo}/engineering/acceptance/lib/payload-discovery.mjs`;
export const id = 'engineering/T2233';
export const tests = ['engineering/F275'];
export const title = 'what the discovery cannot read is UNKNOWN with its cause, never an empty answer and never a pass';
export async function run() {
  assert.ok(existsSync(MODULE), 'engineering/acceptance/lib/payload-discovery.mjs does not exist');
  const { discoverPayload } = await import(pathToFileURL(MODULE).href);
  assert.equal(typeof discoverPayload, 'function', 'discoverPayload is not exported');
  const good = { files: ['package/payload/core/Node.md'], nodes: { 'core/Node.md': 'type: Node\n' }, installation: JSON.stringify({ kinds: ['skill'], engineDirs: ['core'] }) };
  for (const [what, input] of [
    ['no file list', { ...good, files: undefined }],
    ['an empty file list', { ...good, files: [] }],
    ['a Node with no type', { ...good, nodes: { 'core/Node.md': 'no type here\n' } }],
    ['an installation record that does not parse', { ...good, installation: '{not json' }],
    ['no input at all', undefined],
  ]) {
    const out = discoverPayload(input);
    assert.ok(out && typeof out.unknown === 'string' && out.unknown !== '', `${what} must answer { unknown: <cause> }, got ${JSON.stringify(out)}`);
    assert.ok(!('definitions' in out) && !('kinds' in out), `${what} must carry no lists that could be read as empty`);
  }
}
