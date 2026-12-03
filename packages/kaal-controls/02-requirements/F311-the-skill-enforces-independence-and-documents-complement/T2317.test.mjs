// Case controls/T2317 tests: controls/F311
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
export const id = 'controls/T2317';
export const tests = ['controls/F311'];
export const title = "with-other-products.md says what Controls adds next to the KAAL products that run its Cases, wire its Controls and consume its verdicts, how to use it, and that Controls runs alone with none of them, names no product as required, and is pointed to from SKILL.md";
export async function run() {
  const file = join(skill, 'references/with-other-products.md');
  assert.ok(existsSync(file), 'references/with-other-products.md is absent');
  const ref = readFileSync(file, 'utf8');
  const part = (name) => (ref.split(new RegExp(`^## ${name}\\s*$`, 'm'))[1] ?? '').split(/^## /m)[0];
  for (const [name, re] of [['Complementary value', /optional/i], ['How to use it', /\S/], ['Running alone', /runs? (alone|on its own)[\s\S]*(complete|nothing else)/i]]) {
    const p = part(name);
    assert.notEqual(p, '', `with-other-products.md has no section "${name}"`);
    assert.match(p, re, `"${name}" does not say what it should`);
  }
  assert.match(part('Complementary value'), /KAAL Testing[\s\S]*KAAL Guard|KAAL Guard[\s\S]*KAAL Testing/, 'it names no complementing products');
  assert.match(readFileSync(join(skill, 'SKILL.md'), 'utf8'), /references\/with-other-products\.md/, 'SKILL.md does not point to with-other-products.md');
  assert.doesNotMatch(ref, /requires?\s+(KAAL|the KAAL)\s+(Testing|Guard|Engineering|Core|Release)|depends? on\s+(KAAL|the KAAL)\s+(Testing|Guard|Engineering|Core|Release)/i, 'it names a product as required');
}
