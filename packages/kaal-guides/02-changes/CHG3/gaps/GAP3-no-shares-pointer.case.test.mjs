/*---
id: TC10
guid: 00e7fbf9-4ad7-469c-9522-4887cab19613
verifies: [26b57c04-23ec-4dfb-af8f-00c0bd852036]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('GAP3: documents point to SHARES', () => {
  for (const f of ['README.md', 'AGENTS.md', 'skills/kaal-guides/SKILL.md']) {
    const text = readFileSync(new URL('../../../' + f, import.meta.url), 'utf8');
    assert.match(text, /kaal-shares/i, f);
  }
});
