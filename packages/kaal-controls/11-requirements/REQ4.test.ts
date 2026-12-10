/*---
id: TC4
guid: 6e2265d6-2559-4c16-bead-20fc41e3972d
verifies: [491b379b-f6c0-4b53-871b-8de41c902259]
---*/
// Permanent requirement Test Case: the What through the public interface only. It stays when the architecture changes. Imports nothing outside node:*. RED today: kaal-controls does not exist.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';


const src = join(import.meta.dirname, '..', '13-source');

test('TC4: CONTROLS consumes the published SHARES from the registry, vendors nothing, imports no other capability, no file or process module, and starts no command', () => {
  const pkgFile = join(import.meta.dirname, '..', 'package.json');
  assert.ok(existsSync(pkgFile), 'the package declares its dependencies');
  const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'));
  const range = pkg.dependencies?.['@kaihacksai/kaal-shares'];
  assert.match(range ?? '', /^[\^~]?\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/, 'SHARES is a declared dependency at a published version, not a file, path, URL or tarball');
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}).filter((d) => d.startsWith('@kaihacksai/')), ['@kaihacksai/kaal-shares'], 'SHARES is the only KAAL dependency');
  assert.ok(!existsSync(join(import.meta.dirname, '..', 'vendor')), 'nothing is vendored');
  const lockFile = join(import.meta.dirname, '..', 'package-lock.json');
  assert.ok(existsSync(lockFile), 'the lock file records where SHARES came from');
  const lock = JSON.parse(readFileSync(lockFile, 'utf8'));
  const shares = lock.packages?.['node_modules/@kaihacksai/kaal-shares'];
  assert.match(shares?.resolved ?? '', /^https:\/\/registry\.npmjs\.org\/@kaihacksai\/kaal-shares\/-\//, 'SHARES is resolved from the npmjs registry');
  assert.match(shares?.integrity ?? '', /^sha(256|512)-/, 'the resolved SHARES carries an integrity digest');
  assert.ok(existsSync(src), 'the source exists');
  const files = (readdirSync(src, { recursive: true, encoding: 'utf8' }) as string[]).filter((f) => /\.(ts|js|mjs)$/.test(f) && !/\.test\./.test(f));
  assert.ok(files.length > 0, 'there is source to inspect');
  for (const f of files) {
    const text = readFileSync(join(src, f), 'utf8');
    assert.doesNotMatch(text.replace(/kaal-tests\/observer@1/g, ''), /kaal-(tests|guards|hosts|changes|plans|packages|releases|reviews|guides|boots)/, `${f} imports no other capability`);
    assert.doesNotMatch(text, /from ['"](node:)?(fs|path|os|child_process)['"]/, `${f} imports no file, path, OS or process module`);
    assert.doesNotMatch(text, /\bgit\b|\bgh\b/, `${f} starts no Git or GitHub command`);
  }
});
