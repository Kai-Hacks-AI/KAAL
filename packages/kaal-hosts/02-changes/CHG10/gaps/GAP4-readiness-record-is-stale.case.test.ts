/*---
id: TC41
guid: d4dfd268-df2d-4f0b-985b-0bdcc5be9cfe
verifies: [9825a90a-dfc3-46ba-95d7-90e5fac58c39]
---*/
// Change Case of CHG10: tests the delta only (the readiness record's next version equals `package.json`'s version). It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
const root = fileURLToPath(new URL('../../../', import.meta.url));
test('TC41 verifies GAP4: the readiness record states the version of package.json and not that there is none', () => {
  const record = readFileSync(root + '14-operations/release-readiness.md', 'utf8');
  const version = JSON.parse(readFileSync(root + 'package.json', 'utf8')).version;
  assert.ok(record.includes(`**Next version:** \`${version}\``));
  assert.ok(!/No `package\.json` yet/.test(record));
});
