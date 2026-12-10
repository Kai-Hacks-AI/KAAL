/*---
id: TC28
guid: 01b9fb6a-6ee0-45c0-b0a1-e3332d2464c6
verifies: [25b1e410-1bf1-4ab7-bbb8-e6c8122fdb55]
---*/
// Change Case of GAP1: the scripts are declared, and neither runs a fixture, whose Cases are RED by design (one fixture Case run by a script
// would fail it for ever). It reads the declaration and the files its patterns expand to; it runs no script.
// RED at PLAN: the package declares neither script yet (CHG6).
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from '../../../11-requirements/conformance.ts';

const scripts = (JSON.parse(readFileSync(join(own, 'package.json'), 'utf8')).scripts ?? {}) as Record<string, string>;

for (const name of ['test:source', 'test:changes']) {
  test(`GAP1: ${name} is declared and runs no fixture`, () => {
    assert.ok(scripts[name], `${name} is declared`);
    const patterns = [...scripts[name].matchAll(/"([^"]+)"|'([^']+)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]).filter((p) => /\.test\./.test(p));
    assert.ok(patterns.length, 'it names the Cases it runs');
    const ran = patterns.flatMap((pattern) => globSync(pattern, { cwd: own })).map((path) => path.split('\\').join('/'));
    assert.ok(ran.length > 0, 'it runs at least one Case');
    assert.deepEqual(ran.filter((path) => path.split('/').includes('fixtures')), []);
  });
}
