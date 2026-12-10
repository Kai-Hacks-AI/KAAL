/*---
id: TC23
guid: 5687c0f2-66a3-4d92-be10-f318f4cd50ff
verifies: [9cc20723-be4a-474b-b09f-d53ca3dfed52]
---*/
// Change Test Case of CHG9: it verifies the delta of GAP1 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the command component documents the listing.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('TC23: the command component documents the listing', () => {
  const text = readFileSync(join(pkg, '12-architecture', 'components', 'command.md'), 'utf8');
  assert.ok(text.includes('kaal-changes list'), 'it names kaal-changes list');
  assert.ok(text.includes('--report'), 'it names --report');
});
