/*---
id: TC2
guid: 92859cc8-3f11-4118-8721-76ac14b17bfc
verifies: [67f258bc-85c6-4ddd-8dc7-16cedc70f105]
---*/
// Change Case of CHG4: it verifies the delta of GAP1 directly and dies with the Change. It executes no Case and reads no Observer report.
// Delta: the reference states the id forms CHG<n>, GAP<n> and BLK<n>, and this Change's own folder and elements already follow them.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const reference = join(pkg, '13-source', 'skills', 'kaal-changes', 'references', 'change.md');
const change = join(import.meta.dirname, '..');

test('TC2: the reference states the three id forms', () => {
  assert.ok(existsSync(reference), 'the reference exists');
  const text = readFileSync(reference, 'utf8');
  for (const form of ['CHG<n>', 'GAP<n>', 'BLK<n>']) assert.ok(text.includes(form), `the reference states ${form}`);
});

test('TC2: the check component documents the public check', () => {
  const component = join(pkg, '12-architecture', 'components', 'check.md');
  assert.ok(existsSync(component), 'the check component exists');
  assert.ok(readFileSync(component, 'utf8').includes('check(pkg'), 'it documents check(pkg)');
});

test('TC2: this Change and its gaps follow the id forms', () => {
  assert.match(change.split('/').pop()!, /^CHG\d+$/, 'the Change folder is CHG<n>');
  for (const f of readdirSync(join(change, 'gaps')).filter((n) => n.endsWith('.md'))) assert.match(f, /^GAP\d+-/, `${f} starts with GAP<n>`);
});
