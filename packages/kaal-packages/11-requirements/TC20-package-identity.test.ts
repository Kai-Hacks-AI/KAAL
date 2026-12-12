/*---
id: TC20
guid: db04a36c-c43d-4195-a411-e3be309861c2
verifies: [6fab70a4-294a-4565-9a57-c129985876f9]
---*/
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { install, output, run, report } from './fixtures/pick-pack.ts';
import { setup } from './fixtures/source.ts';

function fixture(work, folder, version, body) {
  const source = join(work, folder);
  mkdirSync(source);
  writeFileSync(join(source, 'package.json'), JSON.stringify({ name: '@kaihacksai/identity-fixture', ...(version !== undefined && { version }), license: 'MIT', bin: { 'identity-fixture': 'index.js' }, files: ['index.js'] }));
  writeFileSync(join(source, 'README.md'), '# Fixture\n');
  writeFileSync(join(source, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(source, 'index.js'), `#!/usr/bin/env node\nconsole.log(${JSON.stringify(body)});\n`, { mode: 0o755 });
  return source;
}

test('TC20 verifies REQ11: the receipt carries the SemVer and a content digest, equal for equal content and different for changed content', context => {
  const { work, command } = setup(context);
  const pick = (folder, version, body) => {
    const result = output(command('pick', fixture(work, folder, version, body)));
    context.after(() => rmSync(dirname(result.handoff), { recursive: true, force: true }));
    return result.identity;
  };
  const first = pick('identity-first', '1.2.3', 'one');
  const again = pick('identity-again', '1.2.3', 'one');
  const changed = pick('identity-changed', '1.2.3', 'two');
  assert.equal(first.version, '1.2.3');
  assert.ok(typeof first.digest === 'string' && first.digest.length > 0, 'the digest is present');
  assert.deepEqual(again, first);
  assert.equal(changed.version, first.version);
  assert.notEqual(changed.digest, first.digest);
});

test('TC20 verifies REQ11: a package without a version, outside any Git SemVer tag, has the version 0.0.0', context => {
  const { work, command } = setup(context);
  const result = output(command('pick', fixture(work, 'identity-versionless', undefined, 'one')));
  context.after(() => rmSync(dirname(result.handoff), { recursive: true, force: true }));
  assert.equal(result.identity.version, '0.0.0');
  assert.ok(result.identity.digest);
});

test('TC20 verifies REQ11: a package without a version takes the version of its Git SemVer tag', context => {
  const { work, command } = setup(context);
  const source = fixture(work, 'identity-tagged', undefined, 'one');
  const git = (...args) => assert.equal(run('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], source).status, 0);
  git('init', '-q');
  git('add', '.');
  git('commit', '-q', '-m', 'fixture');
  git('tag', '@kaihacksai/identity-fixture@1.4.0');
  const result = output(command('pick', source));
  context.after(() => rmSync(dirname(result.handoff), { recursive: true, force: true }));
  assert.equal(result.identity.version, '1.4.0');
});

test('TC20 verifies REQ11: the identity survives Pack and installation and is readable from the installed package without PACKAGES', context => {
  const { work, toolTarball, command } = setup(context);
  const picked = output(command('pick', fixture(work, 'identity-installed', '2.0.0', 'one')));
  context.after(() => rmSync(dirname(picked.handoff), { recursive: true, force: true }));
  const packed = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  assert.deepEqual(packed.identity, picked.identity);
  const consumer = join(work, 'identity-consumer');
  install(packed.tarball, consumer);
  const read = JSON.parse(readFileSync(join(consumer, 'node_modules', '@kaihacksai', 'identity-fixture', 'identity.json'), 'utf8'));
  assert.deepEqual(read, picked.identity);
});

const name = '@kaihacksai/identity-fixture';

function tagged(context, folder, tags) {
  const { work, command } = setup(context);
  const source = fixture(work, folder, undefined, 'one');
  const git = (...args) => assert.equal(run('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], source).status, 0);
  git('init', '-q');
  git('add', '.');
  git('commit', '-q', '-m', 'fixture');
  for (const tag of tags) git('tag', tag);
  const result = output(command('pick', source));
  context.after(() => rmSync(dirname(result.handoff), { recursive: true, force: true }));
  return result.identity.version;
}

test('TC20 verifies REQ11: an explicit version that is not a valid SemVer is refused', context => {
  const { work, command } = setup(context);
  for (const version of ['1.2', 'latest', '01.2.3', 'v1.2.3', '1.2.3.4', '1.2.3-', '']) {
    const result = command('pick', fixture(work, `identity-invalid-${version.replace(/\W/g, '_') || 'empty'}`, version, 'one'));
    assert.equal(result.status, 1, `version "${version}" is refused`);
    const receipt = report(result.stdout);
    assert.equal(receipt.verdict, 'needs-fix');
    assert.equal(receipt.handoff, undefined, 'no handoff is written');
  }
});

test('TC20 verifies REQ11: a tag of this package takes precedence over a generic tag, and tags of other packages are ignored', context => {
  assert.equal(tagged(context, 'identity-precedence', ['v9.0.0', '3.0.0', `${name}@1.4.0`]), '1.4.0');
  assert.equal(tagged(context, 'identity-unrelated', ['@kaihacksai/other@3.0.0', 'other@4.0.0']), '0.0.0');
  assert.equal(tagged(context, 'identity-generic', ['v2.1.0']), '2.1.0');
});

test('TC20 verifies REQ11: among several valid tags the highest SemVer is selected, and invalid tags are ignored', context => {
  assert.equal(tagged(context, 'identity-highest', [`${name}@1.9.0`, `${name}@1.10.0`, `${name}@1.10.0-rc.1`, `${name}@1.x`, `${name}@01.2.3`]), '1.10.0');
  assert.equal(tagged(context, 'identity-prerelease', [`${name}@2.0.0-rc.1`, `${name}@2.0.0-beta.2`]), '2.0.0-rc.1');
});

test('TC20 verifies REQ11: Pack refuses a shipped identity file that contradicts the receipt identity, even when its own integrity is consistent', context => {
  const { work, toolTarball, command } = setup(context);
  const picked = output(command('pick', fixture(work, 'identity-contradicted', '2.0.0', 'one')));
  context.after(() => rmSync(dirname(picked.handoff), { recursive: true, force: true }));
  const contradiction = Buffer.from(JSON.stringify({ version: '9.9.9', digest: picked.identity.digest }) + '\n');
  writeFileSync(join(dirname(picked.handoff), 'dist', 'identity.json'), contradiction);
  const receipt = JSON.parse(readFileSync(picked.handoff, 'utf8'));
  const entry = receipt.files.find(file => file.path === 'identity.json');
  entry.size = contradiction.length;
  entry.integrity = `sha512-${createHash('sha512').update(contradiction).digest('base64')}`;
  writeFileSync(picked.handoff, JSON.stringify(receipt, null, 2) + '\n');
  const result = command('pack', picked.handoff, '--tool-tarball', toolTarball);
  assert.notEqual(result.status, 0, 'Pack refuses');
  assert.equal(JSON.parse(result.stdout).detail?.report, undefined, 'no successful receipt');
});
