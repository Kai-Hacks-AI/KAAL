// Case controls/T2305 tests: controls/F305
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const guide = join(skill, 'references/assignment.md');
const read = () => { assert.ok(existsSync(guide), 'references/assignment.md is absent'); return readFileSync(guide, 'utf8'); };
const part = (ref, name) => (ref.split(new RegExp('^## ' + name + '\\s*$', 'm'))[1] ?? '').split(/^## /m)[0];
export const id = 'controls/T2305';
export const tests = ['controls/F305'];
export const title = "the two examples of assignment.md, run through judgeTrustedSteps with complete true, give PASS for the trusted one and FAIL with untrusted-actor for the other, as the guide says";
export async function run() {
  const ref = read();
  const ex = part(ref, 'Examples');
  assert.notEqual(ex, '', 'assignment.md has no section "Examples"');
  const blocks = [...ex.matchAll(/```json\n([\s\S]*?)```/g)].map((m) => JSON.parse(m[1]));
  assert.equal(blocks.length, 2, 'the Examples hold two JSON examples');
  const { judgeTrustedSteps: judge } = await import(pathToFileURL(join(skill, 'scripts/trusted-steps.mjs')).href);
  const [ok, bad] = blocks.map((b) => judge({ complete: true, ...b }));
  assert.equal(ok.verdict, 'PASS', 'the trusted example is not a pass');
  assert.equal(bad.verdict, 'FAIL', 'the untrusted example is not a failure');
  assert.deepEqual(bad.findings.map((f) => f.kind), ['untrusted-actor']);
  assert.match(ex, /untrusted-actor/, 'the guide does not name the finding of the second example');
}
