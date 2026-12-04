/*---
id: P7
guid: 9bcae8fa-433d-42c1-a4cf-681ba594118c
verifies: [56e9fe19-7da5-4780-9e72-b712ad7ca1d3]
---*/
// P1 to P3 score the package they are pointed at: they accept a conforming package and do not import the own reference
// RED at PLAN: P1 to P3 assert that the own reference exists, so they are RED on any package (G6).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const here = import.meta.dirname;
const run = (name: string, fixture: string) => {
  const { NODE_TEST_CONTEXT: _drop, ...env } = process.env;
  return spawnSync(process.execPath, ['--test', join(here, name)], { encoding: 'utf8', env: { ...env, KAAL_PLANS_TARGET: join(here, 'fixtures', fixture) } }).status;
};

for (const name of ['P1.test.ts', 'P2.test.ts', 'P3.test.ts']) {
  test(`P7: ${name} does not import the own reference`, () => {
    const imports = /import \{([^}]*)\} from '\.\/conformance\.ts'/.exec(readFileSync(join(here, name), 'utf8'))?.[1] ?? '';
    assert.ok(!/\bstandard\b/.test(imports), `${name} imports only the checks and the target`);
  });
  test(`P7: ${name} accepts the conforming package`, () => {
    assert.equal(run(name, 'conforming'), 0);
  });
}
