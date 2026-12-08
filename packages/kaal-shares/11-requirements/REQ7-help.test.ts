/*---
id: TC308
guid: 1ee08847-558a-4328-ad90-83e79bc1dc1e
verifies: [fad4b09d-b24e-427e-8dfc-a7e632f66ee1]
---*/
// Target Case, RED until the DO delivers the SHARES library and `kaal-shares`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { library } from './support-contract.ts';
import { spawnSync } from 'node:child_process';
import { binPath } from './support-contract.ts';

test('REQ7: common help', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  for (const a of [['help'], ['--help'], ['-h']]) assert.equal(s.isHelpRequest(a), true);
  assert.equal(s.isHelpRequest(['verify', 'result']), false);
  const text = s.helpText({ command: 'demo', purpose: 'does a thing', usage: 'demo <file>', examples: ['demo a.json'] });
  assert.match(text, /demo/);
  assert.match(text, /does a thing/);
  assert.match(text, /demo <file>/);
  for (const code of ['0', '1', '2', '3']) assert.match(text, new RegExp('\\b' + code + '\\b'));
  assert.match(text, /kaal-shares\/result@1/);
  assert.equal(text, s.helpText({ command: 'demo', purpose: 'does a thing', usage: 'demo <file>', examples: ['demo a.json'] }));
  assert.equal(s.helpText({ command: 'kaal-guards', purpose: 'p', usage: 'u' }), s.helpText({ command: 'kaal-guards', purpose: 'p', usage: 'u' }), 'same content however it is reached');
  const bin = binPath();
  assert.ok(bin, 'the command exists');
  for (const a of [['help'], ['verify', 'result', '--help']]) {
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    const r = spawnSync(process.execPath, [bin!, ...a], { encoding: 'utf8', env });
    assert.equal(r.status, 0);
    assert.match(r.stdout, /kaal-shares/);
  }
});
