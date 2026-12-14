/*---
id: TC672
guid: c5086b80-0492-4293-86e2-17da6501773a
verifies: [451942ec-4b6d-4999-909e-c1ca5bcde81f]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pkg, run, view, world } from './outdated-hint.fixture.ts';

const ask = (installed: string, latest: string) => run(world({ files: pkg('kaal-a', {}, { typescript: installed }), npm: { typescript: { out: view(latest) } } }), ['packages/kaal-a/x.md']);

test('GAP5: numeric prerelease identifiers are numbers: rc.2 is older than rc.10, not the other way', () => {
  assert.match(ask('1.0.0-rc.2', '1.0.0-rc.10').out, /^hint: kaal-a: typescript 1\.0\.0-rc\.2 -> 1\.0\.0-rc\.10$/m);
  const b = ask('1.0.0-rc.10', '1.0.0-rc.2'); assert.ok(!/->/.test(b.out), b.out); assert.match(b.out, /up to date/);
});
test('GAP5: a release is newer than its prereleases, and a numeric identifier is older than a text one', () => {
  assert.match(ask('1.0.0-rc.1', '1.0.0').out, /1\.0\.0-rc\.1 -> 1\.0\.0$/m);
  assert.ok(!/->/.test(ask('1.0.0', '1.0.0-rc.1').out));
  assert.match(ask('1.0.0-1', '1.0.0-alpha').out, /1\.0\.0-1 -> 1\.0\.0-alpha$/m);
  assert.match(ask('1.0.0-rc', '1.0.0-rc.1').out, /1\.0\.0-rc -> 1\.0\.0-rc\.1$/m);
});
test('GAP5: the action check orders prereleases the same way', () => {
  const src = 'engineering/13-source/github/workflows/x.yml', S = 'a'.repeat(40);
  const r = world({ files: { [src]: `jobs:\n  a:\n    steps:\n      - uses: acme/tool@${S} # v1.0.0-rc.2\n` }, gh: { 'acme/tool__v1.0.0-rc.2': S, 'acme/tool': 'v1.0.0-rc.10' } });
  assert.match(run(r, [src]).out, /acme\/tool v1\.0\.0-rc\.2 -> v1\.0\.0-rc\.10/);
});
