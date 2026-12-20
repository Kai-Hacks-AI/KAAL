/*---
id: TC31
guid: e6cc2c49-7e2d-46d6-b24f-7118afaeb555
verifies: [a46e36fe-34f6-4669-b80f-eb0dbffdc8da]
---*/
// Change Test Case of CHG11: it verifies the delta of GAP2 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: an element that states a kind that its place does not give is reported by the check, as the check could not before.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { check } from '../../../13-source/skills/kaal-changes/libs/check.ts';

function put(root: string, f: string, text: string) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }

test('TC31: a Change record that states the kind gap is reported with the kind it states', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc31-'));
  put(root, '02-changes/CHG1/change.md', `---\nid: CHG1\nguid: ${randomUUID()}\nkind: gap\n---\n`);
  const facts = check(root).filter((x) => (x.rule as string) === 'REQ21');
  assert.deepEqual(facts.map((x) => [x.element, x.found, x.expected]), [['02-changes/CHG1/change.md', 'gap', 'change']]);
});
