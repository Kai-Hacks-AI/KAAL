/*---
id: TC319
guid: c18289ef-e15d-436e-8be2-ecf265116818
verifies: [6782f30b-7568-4ec5-acc4-c2e2e787ed33]
---*/
// Target Case, RED until the DO delivers `verify self`. It runs the built command on a copy of the Skill folder alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { binRel, builtRoot, libRel, library, run, skillOnly } from './support.ts';

test('REQ18: verify self tests SHARES from the Skill alone', () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const alone = skillOnly(root);
  assert.ok(!existsSync(join(alone, 'package.json')), 'the copy holds no root manifest');
  const r = run(alone, ['verify', 'self']);
  assert.equal(r.status, 0, 'a healthy SHARES passes its own self-check');
  assert.equal(r.result.tool, 'kaal-shares verify self');
  assert.equal(r.result.kind, 'deterministic');
  assert.equal(r.result.outcome, 'PASS');
  const cases = r.result.detail?.cases;
  assert.ok(cases && Object.keys(cases).length > 0, 'detail reports the self-check Cases');
  assert.ok(Object.values(cases).every((o) => o === 'GREEN'), 'every Case is GREEN');
  assert.equal(r.result.detail?.schema, 'kaal-tests/observer@1', 'detail is Observer-shaped, following the kaal-tests contract');
  assert.ok(Object.keys(cases).every((guid) => /^[0-9a-f-]{36}$/.test(guid)), 'Cases are keyed by the guid they verify');
  assert.ok(Object.keys(cases).every((guid) => r.result.detail?.execution?.[guid] === 'succeeded'), 'every Case executed');
  assert.equal(r.result.detail?.complete, true, 'the run is complete');
  assert.equal(run(alone, ['verify', 'self', 'extra']).status, 3, 'an argument is wrong usage');
});

// A damaged copy of the deployed Skill tells the three situations a consumer must distinguish.
test('REQ18: verify self reports FAIL and UNKNOWN, and a command that cannot start produces no result', async () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const lib = (alone: string) => join(alone, libRel()?.replace(/^\.\//, '') ?? 'missing');
  const scripts = (alone: string) => join(alone, 'skills', 'kaal-shares', 'scripts');

  // reported FAIL: the command starts, the library misbehaves, a Case is RED
  const broken = skillOnly(root);
  writeFileSync(lib(broken), readFileSync(lib(broken), 'utf8').replace(/export\s+function\s+exitCodeOf\s*\([^)]*\)\s*\{/, (m) => `${m} return 0;`));
  const failed = run(broken, ['verify', 'self']);
  assert.equal(failed.status, 1, 'a misbehaving library is a reported FAIL');
  assert.equal(failed.result.outcome, 'FAIL');
  assert.ok(Object.values(failed.result.detail?.cases ?? {}).includes('RED'), 'the RED Case is named');

  // reported UNKNOWN: no self-check Cases remain, so nothing can be observed
  const bare = skillOnly(root);
  const entry = join(bare, binRel() ?? 'missing');
  for (const f of readdirSync(scripts(bare), { recursive: true, encoding: 'utf8' })) {
    const path = join(scripts(bare), f);
    if (path !== entry && /\.(js|mjs)$/.test(f)) rmSync(path, { force: true });
  }
  const unknown = run(bare, ['verify', 'self']);
  assert.equal(unknown.status, 2, 'missing Cases are a reported UNKNOWN');
  assert.equal(unknown.result.outcome, 'UNKNOWN');
  assert.notEqual(unknown.result.detail?.complete, true, 'the run is incomplete');

  // failed invocation: the library cannot load, so the command cannot start and no result exists
  const dead = skillOnly(root);
  rmSync(lib(dead), { force: true });
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [join(dead, binRel() ?? 'missing'), 'verify', 'self'], { encoding: 'utf8', env });
  const s = await library(root);
  assert.equal(typeof s?.interpretRun, 'function');
  const seen = s.interpretRun({ exit: r.status, stdout: r.stdout ?? '', kind: 'deterministic' });
  assert.equal(seen.invocation, 'FAILED', 'a command that cannot start is a failed invocation');
  assert.equal(seen.outcome, 'ERROR', 'never FAIL, even where the exit code is 1');
});

