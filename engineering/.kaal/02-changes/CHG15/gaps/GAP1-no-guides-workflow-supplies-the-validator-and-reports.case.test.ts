/*---
id: TC32
guid: 7aa64693-1dc3-4945-b544-e3cd4bf36672
verifies: [f116e609-6911-4588-877d-b627f24b990f]
---*/
// Change Case of CHG15: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../../13-source/github/workflows/kaal-guides.yml', import.meta.url), 'utf8');
const at = (re: RegExp) => { const i = y.search(re); assert.ok(i >= 0, String(re) + ' is in the workflow'); return i; };

test('GAP1: an independent KAAL guides workflow verifies the package kaal-guides', () => {
  assert.match(y, /^name:\s*KAAL guides\s*$/m);
  assert.match(y, /name:\s*verify kaal-guides\s*$/m);
  assert.doesNotMatch(y, /verify Skill standard|verify skill/, 'the Skill standard is a separate job, not this one');
  assert.doesNotMatch(y, /workflow_call|workflow_run|merge_group/, 'independent and not required');
  assert.match(y, /contents:\s*read/);
});

test('GAP1: the pinned validator and the supplier reports are supplied before kaal-guides is verified', () => {
  const validator = at(/skills-ref==0\.1\.1|--require-hashes/);
  assert.match(y, /--require-hashes/, 'the validator is installed by hash');
  const supplier = at(/verify [^\n]*packages\/kaal-shares/);
  const guides = at(/verify packages\/kaal-guides/);
  assert.match(y, /KAAL_OBSERVER_REPORT/, 'the reports are handed to the run');
  assert.ok(validator < guides && supplier < guides, 'prerequisites come before the verification');
  assert.match(y, /kaal-shares-observer-report|kaal-guides-observer-report/, 'the reports are kept');
});

test('GAP1: nothing is skipped, masked or weakened', () => {
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true|--skip|--exclude|--grep/);
});
