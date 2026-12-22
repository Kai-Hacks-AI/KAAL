/*---
id: TC782
guid: 93d1983f-6e54-4bf8-ada5-8d54bfc2768a
verifies: [8c91eb83-9877-40b8-8b99-b1da72d98c56]
---*/
// Change Test Case of CHG76: it dies with the Change. It reads the workflow source and the real publishing.json of this repository.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const wf = readFileSync(new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
const config = JSON.parse(readFileSync(new URL('../../../config/publishing.json', import.meta.url), 'utf8'));
const job = (name: string) => {
  const a = wf.indexOf(`\n  ${name}:\n`); assert.ok(a >= 0, `job ${name}`);
  const rest = wf.slice(a + 1); const next = rest.slice(1).search(/\n {2}[a-z-]+:\n/);
  return next < 0 ? rest : rest.slice(0, next + 1);
};
const step = (text: string, marker: string) => {
  const at = text.indexOf(marker); assert.ok(at >= 0, `${marker} is found`);
  const start = text.lastIndexOf('\n      - ', at); const end = text.indexOf('\n      - ', at);
  return text.slice(start, end < 0 ? undefined : end);
};
const block = () => { const a = wf.indexOf('# publisher-begin'), b = wf.indexOf('# publisher-end'); assert.ok(a >= 0 && b > a, 'the publisher block exists'); return wf.slice(a, b); };

test('GAP2: the comparison is a step of prepare publishing, after the guard and before anything is installed, read from the registry, picked or packed', () => {
  const prepare = job('prepare-publishing');
  const at = prepare.indexOf('# publisher-begin');
  assert.ok(at >= 0, 'it is in prepare publishing');
  for (const later of ['npm ci', '# tag-begin', '# preflight-begin', 'packages-tool.sh pick']) {
    const l = prepare.indexOf(later); assert.ok(l > at, `it runs before ${later}`);
  }
  assert.ok(prepare.indexOf('# guard-end') < at, 'it runs after the guard');
});

test('GAP2: nothing lets staging go on past it: it runs in stage mode, it does not continue on error, and stage publishing needs prepare publishing', () => {
  const s = step(job('prepare-publishing'), '# publisher-begin');
  assert.match(s, /if: inputs\.mode == 'stage'/, 'it runs in stage mode');
  assert.doesNotMatch(s, /continue-on-error/, 'a FAIL or UNKNOWN fails the step');
  assert.match(job('stage-publishing'), /needs: prepare-publishing/);
  const inputs = wf.slice(wf.indexOf('    inputs:\n'), wf.indexOf('\npermissions:')).match(/^ {6}([a-z_]+):$/gm)?.map((l) => l.trim().slice(0, -1));
  assert.deepEqual(inputs, ['mode', 'package', 'authorization', 'stage_run'], 'no dispatch input is a way past it');
});

test('GAP2: the block compares and judges nothing of PACKAGES: it calls no tool and no node, and holds no provider table', () => {
  const b = block();
  for (const word of ['packages-tool', 'node ', 'kaal-packages', 'PROVIDERS']) assert.ok(!b.includes(word), `the block holds no ${word}`);
});

test('GAP2: publishing.json states the trusted publisher of this repository: the canonical provider, the repository, this workflow file and the ref the guard requires', () => {
  assert.equal(config.github?.provider, 'github-actions', 'the canonical name PACKAGES knows, with no alias');
  assert.equal(config.github?.repository, 'Kai-Hacks-AI/KAAL');
  assert.equal(config.github?.workflow, 'kaal-publishing.yml', 'the file name of this workflow');
  assert.equal(config.github?.ref, 'refs/heads/main');
  assert.ok(wf.includes(`[ "\${GITHUB_REF:-}" = "${config.github.ref}" ]`), 'the guard requires the same ref');
});
