/*---
id: TC695
guid: dd363abe-0479-43cb-b4bc-9c2b4e5d2363
verifies: [a8f1d437-6b76-4a1b-90e9-9f5dc7953e81]
---*/
// Change Test Case of CHG64: it dies with the Change. The real tests-bin.sh runs against a stub PACKAGES tool and a fake npm.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const script = join(repo, 'engineering/13-source/github/scripts/tests-bin.sh');
// A package that declares a build and a dependency, a stub PACKAGES tool whose Pick makes a dist without node_modules, and a fake npm that installs the declared dependency under --prefix (the environment is faked, the script is real).
const fixture = (deps: Record<string, string>, npmExit: number) => {
  const d = mkdtempSync(join(tmpdir(), 'chg64-')); const p = join(d, 'packages/kaal-tests'); mkdirSync(p, { recursive: true });
  writeFileSync(join(p, 'package.json'), JSON.stringify({ name: 'x', scripts: { build: 'tsc' }, dependencies: deps, bin: { 'kaal-tests': 'skills/kaal-tests/scripts/kaal-tests.mjs' } }));
  const t = join(d, 'packages/kaal-packages/skills/kaal-packages/scripts'); mkdirSync(t, { recursive: true });
  const dist = join(d, 'picked/dist');
  writeFileSync(join(t, 'kaal-packages.mjs'), `import fs from 'node:fs'; if (process.argv[2] === 'pick') { fs.mkdirSync(${JSON.stringify(join(dist, 'skills/kaal-tests/scripts'))}, { recursive: true }); fs.writeFileSync(${JSON.stringify(join(dist, 'skills/kaal-tests/scripts/kaal-tests.mjs'))}, "import { value } from 'dep-x'; console.log(value);"); console.log(JSON.stringify({ dist: ${JSON.stringify(dist)} })); }`);
  const bin = join(d, 'bin'); mkdirSync(bin);
  writeFileSync(join(bin, 'npm'), `#!/bin/sh\necho "$@" >> '${join(d, 'npm.log')}'\nif [ ${npmExit} -ne 0 ]; then exit ${npmExit}; fi\nprefix=""; while [ $# -gt 0 ]; do [ "$1" = --prefix ] && prefix="$2"; shift; done\nmkdir -p "$prefix/node_modules/dep-x"; echo '{"name":"dep-x","type":"module","main":"index.js"}' > "$prefix/node_modules/dep-x/package.json"; echo 'export const value = "resolved";' > "$prefix/node_modules/dep-x/index.js"\n`);
  chmodSync(join(bin, 'npm'), 0o755);
  return { d, dist, bin };
};
const ask = (f: { d: string; bin: string }) => { const r = spawnSync('bash', [script, f.d], { encoding: 'utf8', env: { ...process.env, PATH: f.bin + ':' + process.env.PATH } }); return { code: r.status, out: r.stdout.trim() }; };
const npmLog = (d: string) => existsSync(join(d, 'npm.log')) ? readFileSync(join(d, 'npm.log'), 'utf8') : '';

test('GAP2: a failed install is UNKNOWN (exit 2) and prints no bin path', () => {
  const f = fixture({ 'dep-x': '1.0.0' }, 1); const r = ask(f); assert.equal(r.code, 2); assert.match(r.out, /^UNKNOWN \(the dependencies of the Pick could not be installed\)$/);
});
test('GAP2: a failed install does not fall back to a source path', () => {
  const f = fixture({ 'dep-x': '1.0.0' }, 1); mkdirSync(join(f.d, 'packages/kaal-tests/skills/kaal-tests/scripts'), { recursive: true }); writeFileSync(join(f.d, 'packages/kaal-tests/skills/kaal-tests/scripts/kaal-tests.mjs'), '//');
  const r = ask(f); assert.equal(r.code, 2); assert.doesNotMatch(r.out, /kaal-tests\.mjs$/);
});
