// Case controls/T2113 tests: controls/F275
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2113';
export const tests = ['controls/F275'];
export const title = 'HAPTIC adds no authorization mechanism: no script of the package decides an actor kind may perform a strategy, and A233 records that the kind never authorizes';
export function run() {
  const r = JSON.parse(/```json relations\n([\s\S]*?)\n```/.exec(readFileSync(join(pkg, '03-architecture/A233-haptic-definition/A233.md'), 'utf8'))[1]);
  assert.equal(r.principle, true);
  assert.equal(r['authorization-mechanism'], false);
  assert.equal(r['kind-authorizes'], false);
  assert.ok(!existsSync(join(pkg, 'skills/kaal-controls/scripts/haptic.mjs')), 'a HAPTIC script exists');
  const scripts = join(pkg, 'skills/kaal-controls/scripts');
  for (const f of readdirSync(scripts).filter((n) => n.endsWith('.mjs'))) {
    const text = readFileSync(join(scripts, f), 'utf8');
    assert.ok(!/export\s+(async\s+)?function\s+(decideActor|authorizeActor)\b/.test(text), `${f} exports an actor authorization function`);
  }
}
