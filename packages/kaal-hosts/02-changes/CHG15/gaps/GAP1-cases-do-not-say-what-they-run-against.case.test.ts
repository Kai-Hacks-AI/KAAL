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
const abstractions = ['runtime', 'files', 'commands', 'host-facts', 'declarations', 'github', 'destination', 'package'];

test('TC51 verifies GAP1: every Case of the requirements declares its abstraction and what it runs against', () => {
  const cases = readdirSync(dir).filter((name) => /^TC\d+\.test\.ts$/.test(name));
  assert.ok(cases.length > 0);
  for (const name of cases) {
    const front = /^\/\*---\n([\s\S]*?)\n---\*\//.exec(readFileSync(new URL(name, dir), 'utf8'))?.[1] ?? '';
    const abstraction = /^abstraction: (\S+)$/m.exec(front)?.[1];
    const against = /^runs-against: \[(.*)\]$/m.exec(front)?.[1]?.split(',').map((s) => s.trim());
    assert.ok(abstraction && abstractions.includes(abstraction), `${name} declares a known abstraction`);
    assert.ok(against && against.length > 0 && against.every((s) => s === 'fake' || s === 'real'), `${name} declares runs-against as fake and/or real`);
  }
});
