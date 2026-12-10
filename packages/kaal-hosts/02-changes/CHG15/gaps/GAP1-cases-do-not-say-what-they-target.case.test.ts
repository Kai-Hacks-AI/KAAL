/*---
id: TC51
guid: 0b7803df-30e3-4df2-b9fc-bb2b7fe9c2af
verifies: [da3a8e5e-b708-43df-b597-c6e6c172b851]
---*/
// Change Case of CHG15: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../11-requirements/', import.meta.url);
const front = (name: string): string => /^\/\*---\n([\s\S]*?)\n---\*\//.exec(readFileSync(new URL(name, dir), 'utf8').replaceAll('\r\n', '\n'))?.[1] ?? '';
const expected: Record<string, string> = { 'test-cases/T1.test.mjs': 'os', 'TC14.test.ts': 'os', 'TC17.test.ts': 'os', 'TC42.test.ts': 'os', 'TC7.test.ts': 'github', 'TC8.test.ts': 'github' };

test('TC51 verifies GAP1: a Case that touches the operating system or GitHub declares its hosts abstraction and its target', () => {
  for (const [name, abstraction] of Object.entries(expected)) {
    const header = front(name);
    assert.equal(/^hosts:\n  abstraction: (\S+)$/m.exec(header)?.[1], abstraction, `${name} declares hosts: abstraction: ${abstraction}`);
    const target = /^target: \[(.*)\]$/m.exec(header)?.[1]?.split(',').map((s) => s.trim());
    assert.ok(target && target.length > 0 && target.every((s) => s === 'fake' || s === 'real'), `${name} declares target as fake and/or real`);
  }
});

test('TC51 verifies GAP1: no Case declares a hosts abstraction other than os, github or npmjs', () => {
  for (const name of readdirSync(dir).filter((n) => /^TC\d+\.test\.ts$/.test(n))) {
    const value = /^hosts:\n  abstraction: (\S+)$/m.exec(front(name))?.[1];
    assert.ok(value === undefined || value === 'os' || value === 'github' || value === 'npmjs', `${name} declares an unknown hosts abstraction`);
  }
});
