/*---
id: TC665
guid: b2e29d2f-5ab9-4134-8c44-213aa2dd2177
verifies: [fca592db-9d21-476b-bdca-f5108e1ef5c4]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pkg, run, view, world } from './outdated-hint.fixture.ts';

const ask = (npm: Record<string, { out?: string; code?: number }>, files = pkg('kaal-a', {}, { typescript: '5.9.3' })) => run(world({ files, npm }), ['packages/kaal-a/x.md']);

test('GAP2: a failed registry call is UNKNOWN, never up to date, still exit 0', () => {
  const a = ask({ typescript: { out: '', code: 1 } });
  assert.equal(a.code, 0); assert.match(a.out, /^hint: kaal-a: typescript UNKNOWN \(/m); assert.ok(!/up to date/.test(a.out), a.out);
});
test('GAP2: a structured error, a wrong shape and a version that is not a version are UNKNOWN even when the exit is 0', () => {
  for (const out of ['{"error":{"code":"E404","summary":"Not Found"}}\n', '["5.9.3"]\n', '{"version":"5.9.3"}\n', '"latest"\n', '""\n', 'npm ERR! network\n', '\n']) {
    const a = ask({ typescript: { out, code: 0 } });
    assert.match(a.out, /^hint: kaal-a: typescript UNKNOWN \(/m, 'for ' + JSON.stringify(out) + ': ' + a.out); assert.ok(!/up to date/.test(a.out), a.out);
  }
});
test('GAP2: one unanswered dependency keeps the package from being called up to date', () => {
  const a = ask({ typescript: { out: view('5.9.3') }, zod: { out: '', code: 1 } }, pkg('kaal-a', { zod: '3.0.0' }, { typescript: '5.9.3' }));
  assert.match(a.out, /zod UNKNOWN/); assert.ok(!/up to date/.test(a.out), a.out);
});
test('GAP2: a current version that cannot be established is UNKNOWN', () => {
  const a = ask({ typescript: { out: view('6.0.0') } }, pkg('kaal-a', {}, { typescript: '^5.0.0' }, false));
  assert.match(a.out, /^hint: kaal-a: typescript UNKNOWN \(.*installed version/m); assert.ok(!/->|up to date/.test(a.out), a.out);
});
