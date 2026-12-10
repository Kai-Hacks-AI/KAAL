/*---
id: K5
guid: 69619da6-11fb-4218-a758-ddbc99a3f89d
verifies: [d8fe892a-9848-4e4b-91f5-649224b7c6a6]
---*/
// files in an invented numbered folder are flagged, and a package with no Change is UNKNOWN, never conformant.
// RED at PLAN: conformance.ts has no k5 yet (G5). Fixtures are built at run time.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import * as conformance from '../13-source/skills/kaal-changes/libs/conformance.ts';

const md = (id: string) => `---\nid: ${id}\nguid: ${randomUUID()}\n---\n`;
function pkg(files: string[]): string {
  const root = mkdtempSync(join(tmpdir(), 'k5-'));
  for (const f of files) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), md(f.split('/').pop()!.replace('.md', ''))); }
  return root;
}
const unknown = (p: string): string[] => (conformance as unknown as { unknownChange?: (p: string) => string[] }).unknownChange?.(p) ?? ['unknownChange is not exported'];

test('K5: files in an invented numbered folder are flagged by K1', () => {
  assert.notDeepEqual(conformance.k1(pkg(['10-intent/intent.md', '12-changes/CHG1.md'])), [], 'an invented folder reads GREEN');
  assert.notDeepEqual(conformance.k1(pkg(['10-intent/intent.md', '00-changes/C1.md'])), [], '00-changes reads GREEN');
});

test('K5: a package with no Change is UNKNOWN, one with a Change is not', () => {
  assert.equal(unknown(pkg(['10-intent/intent.md', '11-requirements/REQ1.md'])).length > 0 && !unknown(pkg(['10-intent/intent.md'])).includes('unknownChange is not exported'), true, 'no Change must be UNKNOWN');
  assert.deepEqual(unknown(pkg(['02-changes/C1/plan.md'])), [], 'a placed Change is not UNKNOWN');
});
