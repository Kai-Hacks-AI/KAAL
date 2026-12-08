/*---
id: TC35
guid: 1771af2a-f03e-42b4-b9ff-4fb249561c82
verifies: [84e916a0-62af-41bd-ac73-f96b94a915f7]
---*/
// Change Case of CHG18: it dies with the Change. It reads files only and imports no supplier.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const held = fileURLToPath(new URL('../../../actors/publisher/', import.meta.url));
const fixtures = fileURLToPath(new URL('./fixtures-publisher/', import.meta.url));
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// The rule of what the Publisher is: one app, exactly one ability, a declared logo that is a PNG, an id that is null or a positive integer.
function conforms(dir: string): string[] {
  const findings: string[] = [];
  let d: any;
  try { d = JSON.parse(readFileSync(join(dir, 'publisher.json'), 'utf8')); } catch { return ['publisher.json is missing or unreadable']; }
  if (d.app !== 'publisher') findings.push('the app is not publisher');
  if (!Array.isArray(d.abilities) || d.abilities.length !== 1 || d.abilities[0] !== 'create-release-tag') findings.push('the abilities are not exactly create-release-tag');
  if (typeof d.logo !== 'string' || !d.logo) findings.push('no logo is declared');
  else if (!existsSync(join(dir, d.logo)) || !readFileSync(join(dir, d.logo)).subarray(0, 8).equals(PNG)) findings.push('the logo is not a PNG file');
  if (d.appId !== null && !(Number.isInteger(d.appId) && d.appId > 0)) findings.push('the App id is neither null nor a positive integer');
  return findings;
}

test('GAP1: Engineering holds a Publisher declaration that conforms to the rule', () => {
  assert.deepEqual(conforms(held), []);
});

test('GAP1: the rule rejects each negative fixture', () => {
  for (const name of ['no-abilities', 'no-logo', 'other-ability', 'two-abilities']) {
    assert.notDeepEqual(conforms(join(fixtures, name)), [], name + ' is rejected');
  }
});
