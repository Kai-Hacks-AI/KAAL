/*---
id: TC5
guid: a01dcb1c-7e6c-4b39-b865-e1b04221ce13
verifies: [e85d9353-fbcb-4d98-98fa-e9b76674400f]
---*/
// Change Case of CHG1: it tests the delta itself and dies with the Change. It never runs another Case.
// The delta is the standard and the check that do not exist on main: open while either is missing.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('GAP1 is closed: the learnings standard and the check exist', () => {
  const reference = join(pkg, '13-source', 'skill', 'references', 'learnings.md');
  const script = join(pkg, '13-source', 'skill', 'scripts', 'kaal-learns.ts');
  assert.ok(existsSync(reference), 'references/learnings.md states the standard');
  assert.ok(existsSync(script), 'the check kaal-learns exists');
  const text = readFileSync(reference, 'utf8');
  for (const kind of ['retros', 'research', 'rehearsals', 'reviews']) assert.ok(text.includes(kind), `the standard names ${kind}`);
});
