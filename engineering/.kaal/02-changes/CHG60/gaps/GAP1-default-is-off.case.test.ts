/*---
id: TC675
guid: b7e5842a-c3d6-4971-a65b-ec6539ab5d93
verifies: [9a464d0a-59fa-4520-95f9-ab2b67607120]
---*/
// Change Test Case of CHG60: it dies with the Change. The real route-line.sh and the real RELEASES command.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const home = join(repo, 'engineering/13-source/github/scripts/route-line.sh');
const script = existsSync(home) ? home : join(repo, 'engineering/.kaal/wiring/workflows/route-line.sh');
// A main checkout with the real RELEASES command and a permissive conf (`kaal/**`), so only the name rule can refuse. `sw` is the content of the switch file; null means no file at all; 'DIRECTORY' puts a directory where the file should be, which cannot be read as a file.
const ask = (args: string[], sw: string | null, paths = 'x/1.md\n') => {
  const r = mkdtempSync(join(tmpdir(), 'chg60-'));
  mkdirSync(join(r, 'packages'), { recursive: true }); symlinkSync(join(repo, 'packages/kaal-releases'), join(r, 'packages/kaal-releases'));
  mkdirSync(join(r, 'x/.kaal/config'), { recursive: true });
  writeFileSync(join(r, 'x/.kaal/config/release.conf'), 'any -> kaal/** -> main\nany -> wire/* -> main\nany -> eval/* -> main\nmain -> kaal/**\n');
  if (sw !== null) { mkdirSync(join(r, '.github/.kaal/config'), { recursive: true }); if (sw === 'DIRECTORY') mkdirSync(join(r, '.github/.kaal/config/collector-names.conf')); else writeFileSync(join(r, '.github/.kaal/config/collector-names.conf'), sw); }
  writeFileSync(join(r, 'paths.txt'), paths); const output = join(r, 'output.txt'); writeFileSync(output, '');
  const s = spawnSync('bash', [script, ...args.slice(0, args.indexOf('R')), r, ...args.slice(args.indexOf('R') + 1), join(r, 'paths.txt')], { encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: output, PATH: `${dirname(process.execPath)}:${process.env.PATH}` } });
  return { code: s.status, out: s.stdout, result: readFileSync(output, 'utf8') };
};
const bad = ['kaal/a/b/c', 'kaal/releases/a/b', 'kaal/x', 'kaal/', 'kaal//x', 'kaal/a/'];
for (const sw of [null, '', '# nothing here\n', 'collector-names = off\n']) {
  for (const b of bad) {
    test('GAP1: ' + b + ' reaches RELEASES, switch ' + JSON.stringify(sw), () => {
      const a = ask(['R', b, 'main'], sw); assert.equal(a.code, 0); assert.match(a.out, /^route: PASS \(/);
    });
  }
  test('GAP1: a bad target of a pull request and of a SYNC reaches RELEASES too, switch ' + JSON.stringify(sw), () => {
    assert.match(ask(['R', 'feature/x', 'kaal/a/b/c'], sw).out, /^route: (PASS|FAIL) \((?!kaal\/a\/b\/c: a collector is named exactly)/);
    assert.match(ask(['--sync', 'R', 'main', 'kaal/releases/a/b'], sw).out, /^route: (PASS|FAIL) \((?!kaal\/releases\/a\/b: a collector is named exactly)/);
  });
}
