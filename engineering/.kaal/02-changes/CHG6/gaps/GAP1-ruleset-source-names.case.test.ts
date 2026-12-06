/*---
id: TC11
guid: bf889132-f58b-4830-aa34-3c8504b7890d
verifies: [4651acb1-921f-43ce-a4ca-69287671a444]
---*/
// Change Case of CHG6: it dies with the Change. It reads the ruleset sources and runs nothing.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../config/rulesets/', import.meta.url);
const STATION = /^\d{2} - [a-z]+$/;

test('GAP1: every ruleset source is named by its station, NN - station', () => {
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.ok(files.length > 0, 'no ruleset source found');
  for (const f of files) {
    const { name } = JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as { name?: unknown };
    assert.ok(typeof name === 'string' && STATION.test(name), `${f} is named "${String(name)}", not "NN - station"`);
  }
});
