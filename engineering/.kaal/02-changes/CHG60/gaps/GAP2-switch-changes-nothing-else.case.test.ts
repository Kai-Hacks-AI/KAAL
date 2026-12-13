/*---
id: TC676
guid: c784e65f-814d-4dbf-b821-1cff6a5bae27
verifies: [dec7f22e-24ad-4de8-bf5e-c2ac57192bae]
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
const same: [string[], string][] = [
  [['R', 'kaal/engineering/x', 'main'], 'x/1.md\n'],
  [['R', 'wire/x', 'main'], 'x/1.md\n'],
  [['R', 'eval/engineering', 'main'], 'x/1.md\n'],
  [['R', 'feature/x', 'main'], 'x/1.md\n'],
  [['--sync', 'R', 'main', 'kaal/engineering/x'], 'x/1.md\n'],
  [['--sync', '--no-change', 'R', 'main', 'kaal/engineering/x'], ''],
  [['R', 'kaal/engineering/x', 'main'], 'y/1.md\n'],
];
for (const [args, paths] of same) {
  test('GAP2: ' + args.join(' ') + ' is byte-identical with the switch off and on', () => {
    const off = ask(args, 'collector-names = off\n', paths), on = ask(args, 'collector-names = exact\n', paths), none = ask(args, null, paths);
    assert.equal(off.code, on.code); assert.equal(off.out, on.out); assert.equal(off.out, none.out);
    assert.equal(off.result, on.result); assert.equal(off.result, none.result);
  });
}
