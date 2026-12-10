/*---
id: TC25
guid: c239e732-b98e-4e25-a3f8-27947f739d34
verifies: [29756571-ca62-40e5-bf9b-36d272e1f3e2]
---*/
// Change Test Case of CHG9: it verifies the delta of GAP3 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the gaps state what differs; the indexes are the DO.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('TC25: the gaps of this Change follow the id forms and each states what is current and what is the target', () => {
  const dir = join(import.meta.dirname);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    assert.match(f, /^GAP\d+-/, `${f} starts with GAP<n>`);
    const text = readFileSync(join(dir, f), 'utf8');
    assert.ok(text.includes('**Current (main):**') && text.includes('**Target:**'), `${f} states current and target`);
  }
});
