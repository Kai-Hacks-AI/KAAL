/*---
id: TC660
guid: 6dac47aa-d27d-4439-9137-a4dee7f4d81a
verifies: [ba928481-3d85-4be2-bb7d-232ece60bea0]
---*/
// Change Test Case of CHG56: it dies with the Change. The real route-line.sh runs against the real RELEASES command; the conf is permissive on purpose (`kaal/**`), so only the name rule can refuse.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const home = join(repo, 'engineering/13-source/github/scripts/route-line.sh');
const script = existsSync(home) ? home : join(repo, 'engineering/.kaal/wiring/workflows/route-line.sh');
const root = () => {
  const r = mkdtempSync(join(tmpdir(), 'chg56-'));
  mkdirSync(join(r, 'packages'), { recursive: true }); symlinkSync(join(repo, 'packages/kaal-releases'), join(r, 'packages/kaal-releases'));
  mkdirSync(join(r, 'x/.kaal/config'), { recursive: true });
  writeFileSync(join(r, 'x/.kaal/config/release.conf'), 'any -> kaal/** -> main\nany -> wire/* -> main\nany -> eval/* -> main\nmain -> kaal/**\n');
  writeFileSync(join(r, 'paths.txt'), 'x/1.md\n');
  return r;
};
const ask = (from: string, into: string, sync = false) => {
  const r = root();
  const s = spawnSync('bash', [script, ...(sync ? ['--sync'] : []), r, from, into, join(r, 'paths.txt')], { encoding: 'utf8', env: { ...process.env, PATH: `${dirname(process.execPath)}:${process.env.PATH}` } });
  return { code: s.status, out: s.stdout };
};
test('GAP2: a collector of three segments reaches RELEASES and passes', () => {
  assert.match(ask('kaal/engineering/x', 'main').out, /^route: PASS/);
  assert.match(ask('kaal/releases/route-fix', 'main').out, /^route: PASS/);
  assert.match(ask('feature/x', 'kaal/engineering/x').out, /^route: PASS/);
  assert.match(ask('main', 'kaal/engineering/x', true).out, /^route: PASS/);
});
test('GAP2: branches that are not under kaal/ are judged by RELEASES, not by the name rule', () => {
  assert.match(ask('wire/x', 'main').out, /^route: PASS/);
  assert.match(ask('eval/releases', 'main').out, /^route: PASS/);
  const refused = ask('feature/x', 'main'); assert.equal(refused.code, 1); assert.ok(!/a collector is named/.test(refused.out), refused.out);
});
