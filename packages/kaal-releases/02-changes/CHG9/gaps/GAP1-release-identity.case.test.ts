/*---
id: TC17
guid: 2a095bcc-c3c2-4584-821b-a93e9df25bc3
verifies: [a75f12e8-35a2-47eb-ba8c-56fc9a8fa454]
---*/
// Change Case of CHG9 (dies with the Change): every release record is an object with id REL<n>, kind release, a guid and a version; identity never comes from its path. Green since the DO.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const records = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? records(p) : n === 'release.md' ? [p] : [];
  });
const field = (text: string, key: string): string | undefined => new RegExp(`^${key}:\\s*(.+)$`, 'm').exec(text.split('---')[1] ?? '')?.[1]?.trim();

test('every release record is an object with its own id', () => {
  const found = records(join(pkg, '02-releases'));
  assert.ok(found.length > 0, 'there is a release record');
  const ids = new Set<string>();
  for (const file of found) {
    const text = readFileSync(file, 'utf8');
    const id = field(text, 'id') ?? '';
    assert.match(id, /^REL[1-9]\d*$/, `${file}: id is REL<n>`);
    assert.ok(!ids.has(id), `${file}: id is unique`);
    ids.add(id);
    assert.equal(field(text, 'kind'), 'release', `${file}: kind is release`);
    assert.match(field(text, 'guid') ?? '', /^[0-9a-f-]{36}$/, `${file}: has a guid`);
    assert.ok(field(text, 'version'), `${file}: has a version`);
  }
});

test('the rc.0 record is REL1 and keeps its guid and version', () => {
  const text = readFileSync(join(pkg, '02-releases', '0', '0', '1', 'rc.0', 'release.md'), 'utf8');
  assert.equal(field(text, 'id'), 'REL1');
  assert.equal(field(text, 'guid'), '93b92536-43f1-4771-9cd8-a2575adba02b');
  assert.equal(field(text, 'version'), '0.0.1-rc.0');
});
