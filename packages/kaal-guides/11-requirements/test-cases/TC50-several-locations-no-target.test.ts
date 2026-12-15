/*---
id: TC50
guid: 98bfcdbd-c32b-463f-82cd-feda1d209c7e
verifies: [cc67735a-e066-4189-bc93-f1d514364c86]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { builtCommand } from './fixtures/built.ts';
import { approvedLicences } from './fixtures/command.ts';
import { lastResult, run, skillDir } from './fixtures/command.ts';
import { needValidator } from './fixtures/validator.ts';

test('REQ4: several locations are judged in one answer, each failure names its location', (context) => {
  if (!needValidator(context)) return;
  const good = [skillDir('valid'), skillDir('valid')];
  const all = run(['verify', 'skill', ...good]);
  assert.equal(lastResult(all.stdout)?.outcome, 'PASS');
  const bad = skillDir('invalid');
  const mixed = run(['verify', 'skill', good[0], bad]);
  const result = lastResult(mixed.stdout);
  assert.equal(result?.outcome, 'FAIL');
  assert.equal(mixed.status, 1);
  assert.ok((result?.diagnostics ?? []).every((d) => d.message.includes(bad)), 'every diagnostic names the failing location');
  const missing = run(['verify', 'skill', good[0], skillDir('missing')]);
  assert.equal(lastResult(missing.stdout)?.execution, 'ERROR');
  assert.equal(missing.status, 3);
});

test('REQ4: no location is a usage ERROR, never a PASS', () => {
  const r = run(['verify', 'skill']);
  assert.equal(lastResult(r.stdout)?.execution, 'ERROR');
  assert.equal(r.status, 3);
});

test('REQ4: the command knows no target and reads no configuration', (context) => {
  if (!needValidator(context)) return;
  // A configuration that lists a broken Skill sits where a consumer would keep it. Judging a valid location elsewhere ignores it.
  const root = mkdtempSync(join(tmpdir(), 'guides-conf-'));
  mkdirSync(join(root, '.kaal/config'), { recursive: true });
  writeFileSync(join(root, '.kaal/config/guides.conf'), `${skillDir('invalid')}\n`);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [builtCommand(), 'verify', 'skill', skillDir('valid'), '--approved-licences', approvedLicences()], { encoding: 'utf8', cwd: root, env });
  assert.equal(lastResult(r.stdout)?.outcome, 'PASS');
});
