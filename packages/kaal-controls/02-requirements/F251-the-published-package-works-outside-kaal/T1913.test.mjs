// Case controls/T1913 tests: controls/F251
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T1913';
export const tests = ['controls/F251'];
export const title = 'the packed package installs outside the repository with no other KAAL package: every module loads from outside the tarball and imports only node: modules and its own files, a setup of its own (stations Build and Review) is found, registered and stamped with it, every reference the Skill names exists, and no file names a KAAL package, folder or platform path';
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('NODE_TEST')));
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
export async function run() {
  const work = mkdtempSync(join(tmpdir(), 'controls-outside-'));
  try {
    const out = join(work, 'pack'); mkdirSync(out);
    execFileSync('npm', ['pack', '--pack-destination', out, '--ignore-scripts', '--silent'], { cwd: pkg, env, stdio: ['ignore', 'pipe', 'pipe'] });
    const tgz = readdirSync(out).filter((f) => f.endsWith('.tgz'));
    assert.equal(tgz.length, 1, 'npm pack did not produce one tarball');
    const root = join(work, 'install'); mkdirSync(root);
    execFileSync('tar', ['-xzf', join(out, tgz[0]), '-C', root], { env });
    const pkgRoot = join(root, 'package');
    const files = walk(pkgRoot);
    const mods = files.filter((f) => f.endsWith('.mjs'));
    assert.ok(mods.length > 10, 'the tarball holds almost no module');
    // 1. every module imports only node: modules and files inside the tarball
    for (const f of mods) {
      const text = readFileSync(f, 'utf8');
      for (const m of text.matchAll(/(?:^|\n)\s*(?:import|export)\s[^'"\n]*?from\s*['"]([^'"]+)['"]|(?:^|\n)\s*import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g)) {
        const spec = m[1] ?? m[2] ?? m[3];
        if (spec.startsWith('node:')) continue;
        assert.ok(spec.startsWith('.'), `${relative(pkgRoot, f)} imports ${spec}, which is no node: module and no file of the package`);
        const target = resolve(dirname(f), spec);
        assert.ok(target.startsWith(pkgRoot + '/') && files.includes(target), `${relative(pkgRoot, f)} imports ${spec}, which is not inside the tarball`);
      }
    }
    // 2. a setup of its own is found, registered and stamped with the installed library, from a working directory outside the tarball
    const setup = join(work, 'setup'); mkdirSync(setup);
    const scripts = join(pkgRoot, 'skills/kaal-controls/scripts');
    const probe = `
      import { findControls } from ${JSON.stringify(pathToFileURL(join(scripts, 'lib/find-controls.mjs')).href)};
      import { registryAt } from ${JSON.stringify(pathToFileURL(join(scripts, 'lib/registry.mjs')).href)};
      import { judgeStamp } from ${JSON.stringify(pathToFileURL(join(scripts, 'stamp.mjs')).href)};
      const t = (id, st) => '---\\nid: shop/' + id + '\\ntitle: check the cart\\ndescription: The cart is checked.\\ntype: preventive\\nstatus: designed\\nhas: [shop/G1]\\nstations: ' + st + '\\n---\\n# a control\\n';
      const files = [{ path: 'shop/CTL1.md', text: t('CTL1', '[Review:preventive]') }, { path: 'shop/CTL2.md', text: t('CTL2', '[Build:detective]') }];
      const o = { stations: ['Build', 'Review'] };
      const found = findControls(files, o);
      const stamp = judgeStamp({ declared: 'PREVENTING', runs: [{ run: 'r1', verdict: 'PASS', applied: true, blocked: false }] });
      console.log(JSON.stringify({ valid: found.controls.map((c) => c.valid), review: registryAt(files, 'Review', o).map((r) => r.id), build: registryAt(files, 'Build', o).map((r) => r.id), stamp: stamp.stamp }));`;
    writeFileSync(join(setup, 'probe.mjs'), probe);
    const got = JSON.parse(execFileSync(process.execPath, [join(setup, 'probe.mjs')], { cwd: setup, env, encoding: 'utf8' }));
    assert.deepEqual(got, { valid: [true, true], review: ['shop/CTL1'], build: ['shop/CTL2'], stamp: 'PREVENTING' }, 'the installed library did not serve a setup of its own');
    // 3. every module loads from outside the tarball
    for (const f of mods) {
      const r = execFileSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(pathToFileURL(f).href)}); console.log('ok')`], { cwd: setup, env, encoding: 'utf8' });
      assert.equal(r.trim(), 'ok', `${relative(pkgRoot, f)} did not load outside the repository`);
    }
    // 4. every reference the Skill names exists in the tarball
    const docs = files.filter((f) => f.endsWith('.md'));
    const have = new Set(docs.map((f) => f.slice(f.lastIndexOf('/') + 1)));
    for (const f of docs) for (const m of readFileSync(f, 'utf8').matchAll(/`((?:references\/)?[a-z][a-z-]*\.md)`/g)) {
      assert.ok(have.has(m[1].split('/').pop()), `${relative(pkgRoot, f)} names ${m[1]}, which is not in the tarball`);
    }
    // 5. no file names a KAAL package, folder or platform path
    for (const f of files.filter((x) => /\.(md|mjs|json)$/.test(x))) {
      const text = readFileSync(f, 'utf8');
      for (const bad of [/packages\/kaal-/, /\bkaal-(testing|engineering|hosting|foundation|core|guard|release)\b/, /\.github\//, /14-operations\//, /\bengineering\//]) assert.doesNotMatch(text, bad, `${relative(pkgRoot, f)} names ${bad}`);
    }
  } finally { rmSync(work, { recursive: true, force: true }); }
}
