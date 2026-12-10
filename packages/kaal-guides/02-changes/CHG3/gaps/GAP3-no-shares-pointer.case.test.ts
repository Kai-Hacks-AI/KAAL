/*---
id: TC10
guid: 00e7fbf9-4ad7-469c-9522-4887cab19613
verifies: [26b57c04-23ec-4dfb-af8f-00c0bd852036]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { builtSkill } from '../../../11-requirements/test-cases/fixtures/built.ts';

test('GAP3: documents point to SHARES', () => {
  const files = [
    new URL('../../../README.md', import.meta.url).pathname,
    new URL('../../../AGENTS.md', import.meta.url).pathname,
    join(builtSkill(), 'SKILL.md'),
  ];
  for (const f of files) assert.match(readFileSync(f, 'utf8'), /kaal-shares/i, f);
});
