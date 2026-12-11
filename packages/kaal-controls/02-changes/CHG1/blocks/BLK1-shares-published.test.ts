/*---
id: TC9
guid: 4543706f-bc5f-4fa1-b62e-394883c959f4
verifies: [6412a970-3854-40d9-a455-21d301a6064b]
---*/
// Block Test Case of CHG1: it dies with the Change. It executes no other Test Case: it reads the supplier's Confirm result (KAAL_CONFIRM_RECORD, the `kaal-shares/result@1` reports that PACKAGES' Confirm
// delivered for the published SHARES artifact, as `{ next, latest }`), validates it, and is satisfied only by a COMPLETED PASS for dist-tag `next` naming `@kaihacksai/kaal-shares@0.0.1-rc.0` (that version, not any other) on the npmjs registry.
// An absent, unreadable or foreign record is UNKNOWN (skipped), never satisfied. The consumer (Engineering) hands the record in; CONTROLS reads no other package's folder.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

type Result = { schema?: unknown; tool?: unknown; execution?: unknown; outcome?: unknown; detail?: { report?: unknown } };
function read(): { next?: Result } | undefined {
  const file = process.env.KAAL_CONFIRM_RECORD;
  if (!file) return undefined;
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return undefined; }
}
const next = read()?.next;
const valid = next?.schema === 'kaal-shares/result@1' && next.tool === 'kaal-packages' && typeof next.detail?.report === 'string';
const confirmed = valid && next?.execution === 'COMPLETED' && next.outcome === 'PASS' && /confirmed @kaihacksai\/kaal-shares@0\.0\.1-rc\.0 .* at next on https:\/\/registry\.npmjs\.org/s.test(String(next.detail?.report));

test('BLK1: the published SHARES artifact is confirmed on npmjs', { skip: valid ? false : 'UNKNOWN: no valid Confirm result of PACKAGES for the published SHARES (KAAL_CONFIRM_RECORD)' }, () => {
  assert.ok(confirmed, 'Confirm is not a COMPLETED PASS for @kaihacksai/kaal-shares@0.0.1-rc.0 at next on the npmjs registry');
});
