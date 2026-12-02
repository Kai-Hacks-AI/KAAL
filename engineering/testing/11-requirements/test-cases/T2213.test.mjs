// Case testing/T2213 tests: testing/F178, testing/F180
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const load = (path) => import(pathToFileURL(join(pkg, path)).href);

export const id = 'testing/T2213';
export const tests = ['testing/F178', 'testing/F180'];
export const title = 'testing/F178 the declaration names each fingerprint scanner with its language, extensions and what it recognises and does not, equal to the scanners the code has, and says that a count is bounded by its scanner';

export async function run() {
  assert.ok(existsSync(join(pkg, 'lib/interfaces.mjs')), 'lib/interfaces.mjs is absent');
  const { interfaces } = await load('lib/interfaces.mjs');
  const { SCANNERS } = await load('lib/cases.mjs');
  const decl = interfaces().interfaces;
  for (const e of decl) assert.ok(Array.isArray(e.scanners), `${e.id}: no scanners list`);
  for (const e of decl.filter((x) => x.id !== 'observation')) assert.deepEqual(e.scanners, [], `${e.id}: declares scanners it does not use`);
  const entry = decl.find((e) => e.id === 'observation');
  assert.ok(entry.scanners.length >= 1, 'the observation entry declares no scanner');
  assert.deepEqual(entry.scanners, JSON.parse(JSON.stringify(SCANNERS)), 'the declared scanners differ from the scanners the code has');
  const ids = new Set();
  for (const s of entry.scanners) {
    assert.match(s.id, /^[a-z]+-[a-z0-9-]+@\d+$/, `${s.id}: not a versioned scanner id`);
    assert.ok(!ids.has(s.id), `${s.id}: declared twice`);
    ids.add(s.id);
    assert.ok(typeof s.language === 'string' && s.language, `${s.id}: no language`);
    assert.ok(Array.isArray(s.extensions) && s.extensions.length && s.extensions.every((x) => /^\.[a-z0-9]+$/.test(x)), `${s.id}: no extensions`);
    assert.ok(typeof s.recognises === 'string' && s.recognises.length > 10, `${s.id}: does not say what it recognises`);
    assert.ok(Array.isArray(s.doesNotRecognise) && s.doesNotRecognise.length >= 3 && s.doesNotRecognise.every((x) => typeof x === 'string' && x), `${s.id}: does not say what it does not recognise`);
  }
  const never = entry.never.join('\n');
  assert.match(never, /none-recognised/, 'the observation entry does not say what none-recognised is');
  assert.match(never, /unsupported/, 'the observation entry does not say what unsupported is');
  // No universal claim: nothing in the declaration says that the count covers every language or framework.
  assert.doesNotMatch(JSON.stringify(entry), /every language|all languages|any framework|universal/i, 'the declaration claims universal coverage');
}
