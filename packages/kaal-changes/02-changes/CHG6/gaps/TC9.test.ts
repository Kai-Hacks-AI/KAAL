/*---
id: TC9
guid: 60c88011-31b2-43f3-8a92-8c8d2f66a2fc
verifies: [b510c7af-f3fc-40b8-93af-da163242423e]
---*/
// Change Case of CHG6: it verifies the delta of GAP1 directly and dies with the Change. It executes no Case and reads no Observer report.
// Delta: the listing is documented, and this Change follows the id forms it will list.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const change = join(import.meta.dirname, '..');

test('TC9: the open component documents the public listing', () => {
  const component = join(pkg, '12-architecture', 'components', 'open.md');
  assert.ok(existsSync(component), 'the open component exists');
  assert.ok(readFileSync(component, 'utf8').includes('openChanges(pkg'), 'it documents openChanges(pkg)');
});

test('TC9: this Change and its gaps follow the id forms', () => {
  assert.match(change.split('/').pop()!, /^CHG\d+$/, 'the Change folder is CHG<n>');
  for (const f of readdirSync(join(change, 'gaps')).filter((n) => n.endsWith('.md'))) assert.match(f, /^GAP\d+-/, `${f} starts with GAP<n>`);
});
