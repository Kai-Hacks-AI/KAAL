/*---
id: TC93
guid: 8d2c6b14-3a7e-4e19-b6f5-0c9a1d4e7f52
verifies: [c5b5bd9e-4389-421b-aac3-8295a4afdee5]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { builtCommand, builtPackage } from './fixtures/built.ts';
import { lastResult } from './fixtures/command.ts';
import { laserSkill } from './fixtures/laser-skills.ts';
import { needValidator } from './fixtures/validator.ts';

// A Skill whose frontmatter declares `licence` (none when undefined); the command is run as a consumer runs it, with or without its own list.
const skill = (licence?: string, extra: Record<string, string> = {}): string => {
  const dir = laserSkill(extra);
  writeFileSync(join(dir, 'SKILL.md'), `---\nname: demo\ndescription: A demo skill for verification.\n${licence === undefined ? '' : `license: ${licence}\n`}---\n# Demo\n`);
  return dir;
};
const list = (approved: unknown): string => { const f = join(mkdtempSync(join(tmpdir(), 'guides-lic-')), 'approved.json'); writeFileSync(f, JSON.stringify({ approved })); return f; };
const verify = (dir: string, listFile?: string) => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [builtCommand(), 'verify', 'skill', dir, ...(listFile ? ['--approved-licences', listFile] : [])], { encoding: 'utf8', env });
  const result = lastResult(r.stdout);
  return { outcome: result?.outcome, codes: (result?.diagnostics ?? []).map((d) => d.code), stderr: r.stderr, status: r.status };
};

test('REQ21: a missing, an invalid and an unapproved licence each FAIL alone, with their own code', (context) => {
  if (!needValidator(context)) return;
  const cases: [string, string, string | undefined][] = [
    ['LICENSE_MISSING', skill(), 'MIT'],
    ['LICENSE_INVALID', skill('not a licence!!'), 'MIT'],
    ['LICENSE_NOT_APPROVED', skill('GPL-3.0-only'), 'MIT'],
    ['LICENSE_NOT_APPROVED', skill('MIT AND GPL-3.0-only'), 'MIT'],
  ];
  for (const [code, dir, approved] of cases) {
    const v = verify(dir, list([approved]));
    assert.equal(v.outcome, 'FAIL', code);
    assert.deepEqual(v.codes, [code], code);
  }
});

// Validity and approval are independent: the consumer's approval cannot make an invented identifier valid (SPDX list and expression semantics).
test('REQ21: an invented identifier is invalid even when the consumer explicitly approves it', (context) => {
  if (!needValidator(context)) return;
  const invented: [string, string][] = [
    ['Fake-1.0', 'Fake-1.0'],
    ['MIT AND Fake-1.0', 'MIT AND Fake-1.0'],
    ['GPL-2.0-only WITH Invented-exception', 'GPL-2.0-only WITH Invented-exception'],
    ['mit', 'mit'],
    ['MIT AND', 'MIT AND'],
    ['(MIT OR Apache-2.0', '(MIT OR Apache-2.0'],
  ];
  for (const [licence, approved] of invented) {
    const v = verify(skill(licence), list([approved, 'MIT', 'Apache-2.0']));
    assert.equal(v.outcome, 'FAIL', licence);
    assert.deepEqual(v.codes, ['LICENSE_INVALID'], licence);
  }
  // Without a list the answer for an invalid identifier is still FAIL, not UNKNOWN: validity does not depend on approval.
  const none = verify(skill('Fake-1.0'));
  assert.equal(none.outcome, 'FAIL'); assert.deepEqual(none.codes, ['LICENSE_INVALID']);
});

test('REQ21: SPDX expression semantics decide approval: OR needs one approved side, AND needs both, WITH needs its own entry', (context) => {
  if (!needValidator(context)) return;
  assert.equal(verify(skill('MIT OR GPL-3.0-only'), list(['MIT'])).outcome, 'PASS');
  assert.equal(verify(skill('(MIT AND BSD-3-Clause) OR GPL-3.0-only'), list(['MIT', 'BSD-3-Clause'])).outcome, 'PASS');
  assert.deepEqual(verify(skill('(MIT AND BSD-3-Clause) OR GPL-3.0-only'), list(['MIT'])).codes, ['LICENSE_NOT_APPROVED']);
  assert.deepEqual(verify(skill('GPL-2.0-only WITH Classpath-exception-2.0'), list(['GPL-2.0-only'])).codes, ['LICENSE_NOT_APPROVED'], 'an exception widens the licence: it is approved by its own entry');
  assert.equal(verify(skill('GPL-2.0-only WITH Classpath-exception-2.0'), list(['GPL-2.0-only WITH Classpath-exception-2.0'])).outcome, 'PASS');
  assert.equal(verify(skill('Apache-2.0+'), list(['Apache-2.0+'])).outcome, 'PASS');
});

test('REQ21: a valid licence with no list, or an unreadable list, is UNKNOWN, never PASS', (context) => {
  if (!needValidator(context)) return;
  const none = verify(skill('MIT'));
  assert.equal(none.outcome, 'UNKNOWN'); assert.deepEqual(none.codes, ['LICENSE_APPROVAL_UNAVAILABLE']); assert.equal(none.status, 2);
  const absent = verify(skill('MIT'), join(tmpdir(), 'guides-no-such-list.json'));
  assert.equal(absent.outcome, 'UNKNOWN'); assert.deepEqual(absent.codes, ['LICENSE_APPROVAL_UNREADABLE']);
  const wrong = join(mkdtempSync(join(tmpdir(), 'guides-lic-')), 'wrong.json'); writeFileSync(wrong, '{"approved": "MIT"}');
  assert.equal(verify(skill('MIT'), wrong).outcome, 'UNKNOWN');
});

test('REQ21: an approved licence passes, whichever it is, and nothing is said about a KAAL default', (context) => {
  if (!needValidator(context)) return;
  for (const [licence, approved] of [['MIT', ['MIT']], ['Apache-2.0', ['Apache-2.0']], ['MIT OR Apache-2.0', ['MIT', 'Apache-2.0']], ['Proprietary. LICENSE.txt has complete terms', ['Proprietary. LICENSE.txt has complete terms']]] as const) {
    const dir = skill(licence, licence.startsWith('Proprietary') ? { 'LICENSE.txt': 'terms\n' } : {});
    const v = verify(dir, list(approved));
    assert.equal(v.outcome, 'PASS', licence + ' ' + JSON.stringify(v.codes));
    assert.ok(!/KAAL default|default is/i.test(v.stderr), 'no KAAL-default warning: ' + v.stderr);
  }
  const named = skill('Proprietary. LICENSE.txt has complete terms');
  assert.deepEqual(verify(named, list(['Proprietary. LICENSE.txt has complete terms'])).codes, ['LICENSE_INVALID'], 'a licence file that does not exist is invalid');
});

test('REQ21: the package does not deliver a KAAL default licence policy', () => {
  assert.ok(!existsSync(join(builtPackage(), 'skills', 'kaal-guides', 'references', 'license-policy.json')), 'the policy file is not delivered');
});
