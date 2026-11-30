// Case engineering/T1958 tests: engineering/F261
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const file = join(repo, 'engineering/placement/red-path/RED-PATH.md');
export const id = 'engineering/T1958';
export const tests = ['engineering/F261'];
export const title = 'the red path design names the four kinds with their place and door, the flow, the phase source, the per-OS rule and the map of PLANs';
export async function run() {
  assert.ok(existsSync(file), 'engineering/placement/red-path/RED-PATH.md does not exist');
  const text = readFileSync(file, 'utf8');
  for (const kind of ['planned', 'accepted', 'known', 'regression']) assert.match(text, new RegExp(`\\b${kind}\\b`), `the kind ${kind} is named`);
  for (const word of ['Sits', 'PLAN only', 'Phase source', 'per operating system', 'Map of the PLANs', 'One shared file format', 'read the test through the list', 'any runner works']) assert.ok(text.includes(word), `the record has "${word}"`);
  for (const step of ['Observe', 'Adapt', 'Allow', 'Door', 'Judge', 'Wire', 'Answer']) assert.ok(text.includes(step), `flow step ${step}`);
}
