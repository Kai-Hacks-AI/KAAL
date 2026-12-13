/*---
id: TC661
guid: e2c7fd67-aca2-4c67-95f1-aa915ef24fcd
verifies: [ca502365-ff20-4fb7-a829-eed939253fb5]
---*/
// Change Test Case of CHG56: it dies with the Change. The real route-line.sh and the real RELEASES command.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const home = join(repo, 'engineering/13-source/github/scripts/route-line.sh');
const script = existsSync(home) ? home : join(repo, 'engineering/.kaal/wiring/workflows/route-line.sh');
const ask = (args: string[], paths: string) => {
  const r = mkdtempSync(join(tmpdir(), 'chg56c-'));
  mkdirSync(join(r, 'packages'), { recursive: true }); symlinkSync(join(repo, 'packages/kaal-releases'), join(r, 'packages/kaal-releases'));
  mkdirSync(join(r, '.github/.kaal/config'), { recursive: true }); writeFileSync(join(r, '.github/.kaal/config/collector-names.conf'), 'collector-names = exact\n'); // CHG60: the rule is off unless this file says exact
  writeFileSync(join(r, 'paths.txt'), paths); const output = join(r, 'output.txt'); writeFileSync(output, '');
  const s = spawnSync('bash', [script, ...args.slice(0, args.indexOf('R')), r, ...args.slice(args.indexOf('R') + 1), join(r, 'paths.txt')], { encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: output, PATH: `${dirname(process.execPath)}:${process.env.PATH}` } });
  return { code: s.status, out: s.stdout };
};

test('GAP3: a proven no-op SYNC is skipped with its reason, not passed', () => {
  const a = ask(['--sync', '--no-change', 'R', 'main', 'kaal/engineering/x'], '');
  assert.equal(a.code, 0); assert.equal(a.out, 'route: SKIPPED (a proven SYNC that changes nothing: the head tree equals the base tree, so there is nothing to route)\n');
  assert.ok(!/PASS/.test(a.out));
});
test('GAP3: an empty list alone is never skipped, with or without --sync', () => {
  assert.match(ask(['R', 'feature/x', 'kaal/engineering/x'], '').out, /^route: UNKNOWN/);
  const b = ask(['--sync', 'R', 'main', 'kaal/engineering/x'], ''); assert.equal(b.code, 1); assert.match(b.out, /^route: UNKNOWN/);
});
test('GAP3: contradicting facts are an ERROR, and a bad collector name is still refused first', () => {
  const a = ask(['--no-change', 'R', 'main', 'kaal/engineering/x'], ''); assert.equal(a.code, 1); assert.match(a.out, /^route: ERROR/);
  const b = ask(['--sync', '--no-change', 'R', 'main', 'kaal/engineering/x'], 'x/1.md\n'); assert.equal(b.code, 1); assert.match(b.out, /^route: ERROR/);
  const c = ask(['--sync', '--no-change', 'R', 'main', 'kaal/a/b/c'], ''); assert.equal(c.code, 1); assert.match(c.out, /^route: FAIL \(kaal\/a\/b\/c: a collector is named exactly/);
});
