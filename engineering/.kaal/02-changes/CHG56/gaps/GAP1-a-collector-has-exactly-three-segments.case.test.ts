/*---
id: TC659
guid: 8cb485bb-42e2-4190-8f83-041139591e0e
verifies: [5804803a-28b6-4ab7-bfc2-d6def11ff113]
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
  mkdirSync(join(r, '.github/.kaal/config'), { recursive: true }); writeFileSync(join(r, '.github/.kaal/config/collector-names.conf'), 'collector-names = exact\n'); // CHG60: the rule is off unless this file says exact
  return r;
};
const ask = (from: string, into: string, sync = false) => {
  const r = root();
  const s = spawnSync('bash', [script, ...(sync ? ['--sync'] : []), r, from, into, join(r, 'paths.txt')], { encoding: 'utf8', env: { ...process.env, PATH: `${dirname(process.execPath)}:${process.env.PATH}` } });
  return { code: s.status, out: s.stdout };
};
for (const bad of ['kaal/a/b/c', 'kaal/releases/a/b', 'kaal/x', 'kaal/', 'kaal//x', 'kaal/a/']) {
  test('GAP1: ' + bad + ' is refused as the source of a promotion', () => {
    const a = ask(bad, 'main'); assert.equal(a.code, 1);
    assert.equal(a.out, 'route: FAIL (' + bad + ': a collector is named exactly kaal/<capability>/<name>) → skill kaal-releases\n');
  });
}
test('GAP1: a bad name is refused as the target of a pull request and of a SYNC', () => {
  assert.match(ask('feature/x', 'kaal/a/b/c').out, /^route: FAIL \(kaal\/a\/b\/c: a collector is named exactly/);
  assert.match(ask('main', 'kaal/releases/a/b', true).out, /^route: FAIL \(kaal\/releases\/a\/b: a collector is named exactly/);
});
