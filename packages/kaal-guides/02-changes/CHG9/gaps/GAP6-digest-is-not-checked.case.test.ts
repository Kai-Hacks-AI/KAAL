/*---
id: TC62
guid: 7d93a5e0-74d9-48d5-9c50-7251dcb759aa
verifies: [e07317f8-f01c-4e9b-b9e8-6bc646e46f8b]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { RUN, complete, evalFolder, runJson, withKaal } from './eval-folder.ts';

const SHA512 = `sha512-${'A'.repeat(86)}==`;
const SHA256_HEX = 'a'.repeat(64);
const verify = (files: Record<string, string | null>) => {
  const result = lastResult(run(['verify', 'eval', evalFolder(files, false)]).stdout);
  return { outcome: result?.outcome, codes: (result?.diagnostics ?? []).map((d) => d.code) };
};
const pinned = (digests: Record<string, string>) => withKaal({ digests });

test('GAP6: a placeholder digest is a FAIL even when pinned and observed agree', () => {
  for (const word of ['MATCH', 'match', 'TBD', 'sha256:aaa', '']) {
    const v = verify({ ...pinned({ content: word, tarball: word }), ...complete(), [`${RUN}/run.json`]: runJson({ digests: { content: word, tarball: word } }) });
    assert.equal(v.outcome, 'FAIL', `${JSON.stringify(word)}: ${JSON.stringify(v)}`);
    assert.ok(v.codes.includes('DIGEST_INVALID'), `${JSON.stringify(word)}: ${v.codes}`);
  }
});

test('GAP6: the format is checked before the two values are compared', () => {
  const v = verify({ ...pinned({ content: 'MATCH', tarball: SHA512 }), ...complete(), [`${RUN}/run.json`]: runJson({ digests: { content: 'MATCH', tarball: SHA512 } }) });
  assert.ok(v.codes.includes('DIGEST_INVALID'), String(v.codes));
  assert.ok(!v.codes.includes('RUN_DIGEST'), 'a malformed value is reported as malformed, not as a mismatch');
});

test('GAP6: real digests that agree still pass (control)', () => {
  const digests = { content: SHA512, tarball: `sha256:${SHA256_HEX}` };
  const v = verify({ ...pinned(digests), ...complete(), [`${RUN}/run.json`]: runJson({ digests }) });
  assert.equal(v.outcome, 'PASS', JSON.stringify(v));
});
