/*---
id: TC639
guid: 56582bf7-24ec-497f-9a27-1b6399c19761
verifies: [4f7a8b8a-9fed-4747-8ffb-2ec24220e190]
---*/
// Change Test Case of CHG49: it dies with the Change. The real route-line.sh runs against a stub RELEASES command in a temporary main checkout.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const home = join(repo, 'engineering/13-source/github/scripts/route-line.sh');
const script = existsSync(home) ? home : join(repo, 'engineering/.kaal/wiring/workflows/route-line.sh');

const root = () => {
  const r = mkdtempSync(join(tmpdir(), 'chg49-'));
  const tool = join(r, 'packages/kaal-releases/13-source/skills/kaal-releases/scripts/kaal-releases.ts');
  mkdirSync(join(tool, '..'), { recursive: true });
  writeFileSync(tool, "require('fs').writeFileSync(process.env.ARGS_FILE, JSON.stringify(process.argv.slice(2))); process.stdout.write(process.env.STUB_OUT); process.exit(Number(process.env.STUB_EXIT ?? 0));\n");
  writeFileSync(join(r, 'paths.txt'), 'engineering/x.md\n');
  return r;
};
const pass = JSON.stringify({ outcome: 'PASS', diagnostics: [], detail: { paths: [{ path: 'engineering/x.md', verdict: 'fits' }] } });
const run = (r: string, args: string[], out = pass, exit = 0) => {
  const argsFile = join(r, 'args.json');
  const s = spawnSync('bash', [script, ...args], { encoding: 'utf8', env: { ...process.env, ARGS_FILE: argsFile, STUB_OUT: out, STUB_EXIT: String(exit) } });
  return { code: s.status, out: s.stdout, args: existsSync(argsFile) ? JSON.parse(readFileSync(argsFile, 'utf8')) as string[] : null };
};

test('GAP1: --sync is passed to the RELEASES command', () => {
  const r = root(); const a = run(r, ['--sync', r, 'feature', 'kaal/engineering/x', join(r, 'paths.txt')]);
  assert.ok(a.args?.includes('--sync'), 'the command got --sync: ' + a.out); assert.equal(a.code, 0);
  assert.ok(a.args?.includes('feature') && a.args?.includes('kaal/engineering/x'), 'from and into are unchanged');
});

test('GAP1: without --sync the call is exactly as before', () => {
  const r = root(); const a = run(r, [r, 'feature', 'kaal/engineering/x', join(r, 'paths.txt')]);
  assert.ok(a.args, 'the command ran: ' + a.out); assert.ok(!a.args.includes('--sync'), 'no --sync'); assert.equal(a.code, 0);
});

test('GAP1: the verdict stays the package own with --sync, a FAIL stays a FAIL', () => {
  const r = root(); const fail = JSON.stringify({ outcome: 'FAIL', diagnostics: [{ message: 'a SYNC is never delivered into main' }], detail: { paths: [] } });
  const a = run(r, ['--sync', r, 'main', 'main', join(r, 'paths.txt')], fail, 1);
  assert.equal(a.code, 1); assert.match(a.out, /^route: FAIL/);
});
