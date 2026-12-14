/*---
id: TC100
guid: a370b506-a0be-4317-ba42-78af6647d475
verifies: [1ea7efcc-fcff-4551-ba7e-3a034123e61d]
---*/
// Change Test Case of CHG28: tests the delta only. It runs and reads no other Test Case. The facts it expects in the record are read from the package and from the rc.1 authorization, never copied here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const record = readFileSync(root + '14-operations/release-readiness.md', 'utf8');
const authorization = JSON.parse(readFileSync(root + '02-releases/0/0/1/rc.1/authorization.json', 'utf8'));
const version = JSON.parse(readFileSync(root + 'package.json', 'utf8')).version;

test('TC100 verifies GAP2: the record names the next version and the rc.1 facts its authorization states', () => {
  assert.ok(record.includes(`**Next version:** \`${version}\``), 'the next version is the version of package.json');
  assert.ok(record.includes(authorization.integrity), 'the rc.1 artifact integrity');
  assert.ok(record.includes(authorization.contentIntegrity), 'the rc.1 content integrity');
  assert.ok(record.includes(authorization.sourceRevision), 'the rc.1 source revision');
});

test('TC100 verifies GAP2: the retrospective rc.1 tag is stated as a correction, apart from the original publication', () => {
  assert.ok(record.includes(`@kaihacksai/kaal-hosts@${authorization.version}`), 'the tag is named');
  assert.match(record, /retrospective/i);
  assert.match(record, /original publication/i);
});
