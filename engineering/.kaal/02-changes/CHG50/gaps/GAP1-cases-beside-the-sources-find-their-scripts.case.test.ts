/*---
id: TC641
guid: 7a80274f-d668-4623-a7d6-d5b852f81c20
verifies: [39853928-af24-4932-8373-7e78a13bed93]
---*/
// Change Test Case of CHG50: it dies with the Change. It reads the Case files beside the workflow sources as data.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../../13-source/github/workflows/', import.meta.url);

test('GAP1: every script a Case beside the workflow sources reads by name exists', () => {
  const cases = readdirSync(dir).filter((f) => /\.case\.test\.ts$/.test(f));
  assert.ok(cases.length > 0, 'the Cases are listed');
  const missing: string[] = [];
  for (const f of cases) {
    const text = readFileSync(new URL(f, dir), 'utf8');
    for (const m of text.matchAll(/new URL\(\s*'([^']+\.sh)'\s*,\s*dir\s*\)/g)) if (!existsSync(new URL(m[1], dir))) missing.push(f + ': ' + m[1]);
  }
  assert.deepEqual(missing, [], 'a script read by a Case is not where the Case looks');
});
