// Case testing/T428 tests: testing/F178
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const need = () => assert.ok(existsSync(join(pkg, 'lib/interfaces.mjs')), 'lib/interfaces.mjs is absent');

export const id = 'testing/T428';
export const tests = ['testing/F178'];
export const title = 'testing/F178 interfaces() declares the run report, the expectations, the observation record, the identity check and the exit codes as pure plain data, in one shape, sharing nothing between calls';

export async function run() {
  need();
  const exportsMap = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).exports;
  assert.equal(exportsMap['./interfaces'], './lib/interfaces.mjs', 'the package does not export ./interfaces');
  const { interfaces } = await import(pathToFileURL(join(pkg, 'lib/interfaces.mjs')).href);
  assert.equal(typeof interfaces, 'function');

  const a = interfaces();
  assert.equal(a.schema, 'kaal-testing/interfaces@1');
  assert.deepEqual(a.interfaces.map((e) => e.id), ['run-report', 'expectations', 'observation', 'identity', 'exit']);
  const schemas = { 'run-report': 'kaal-testing/run-report@1', expectations: 'kaal-testing/expectations@1', observation: 'kaal-testing/observation@2', identity: null, exit: null };
  const sentences = (list) => Array.isArray(list) && list.length > 0 && list.every((s) => typeof s === 'string' && s.trim() !== '');
  for (const e of a.interfaces) {
    assert.deepEqual(Object.keys(e).sort(), ['facts', 'guarantees', 'id', 'never', 'scanners', 'schema', 'via'], `${e.id} has another shape`);
    assert.equal(e.schema, schemas[e.id], `${e.id} names another schema`);
    assert.deepEqual(Object.keys(e.via).sort(), ['commands', 'exports'], `${e.id} has another via`);
    for (const x of e.via.exports) assert.match(x, /^kaal-testing\/[a-z-]+#[A-Za-z]+$/, `${e.id}: export ${x} is not <specifier>#<name>`);
    for (const c of e.via.commands) assert.match(c, /^kaal-testing [a-z-]+$/, `${e.id}: command ${c} is not kaal-testing <command>`);
    assert.ok(sentences(e.guarantees), `${e.id} says nothing it guarantees`);
    assert.ok(sentences(e.never), `${e.id} says nothing it never says`);
    assert.ok(Array.isArray(e.facts) && e.facts.every((p) => typeof p === 'string'), `${e.id} has no list of facts`);
  }

  assert.deepEqual(JSON.parse(JSON.stringify(a)), a, 'the value is not plain data');
  assert.deepEqual(interfaces(), a, 'two calls give different values');
  a.interfaces[0].guarantees.push('changed here');
  a.interfaces.pop();
  assert.equal(interfaces().interfaces.length, 5, 'a call shares its value with the next');
  assert.ok(!interfaces().interfaces[0].guarantees.includes('changed here'), 'a call shares its lists with the next');
}
