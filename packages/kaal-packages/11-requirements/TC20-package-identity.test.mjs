/*---
id: TC20
guid: db04a36c-c43d-4195-a411-e3be309861c2
verifies: [6fab70a4-294a-4565-9a57-c129985876f9]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { output, setup } from './test-cases/fixtures/pick-pack.mjs';

function fixture(work, folder, version, body) {
  const source = join(work, folder);
  mkdirSync(source);
  writeFileSync(join(source, 'package.json'), JSON.stringify({ name: 'identity-fixture', version, license: 'MIT', bin: { 'identity-fixture': 'index.js' }, files: ['index.js'] }));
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

test('TC20 verifies REQ11: Pick without a usable package version yields no successful receipt', context => {
  const { work, command } = setup(context);
  const source = fixture(work, 'identity-versionless', '1.0.0', 'one');
  writeFileSync(join(source, 'package.json'), JSON.stringify({ name: 'identity-fixture', license: 'MIT', bin: { 'identity-fixture': 'index.js' }, files: ['index.js'] }));
  const result = command('pick', source);
  assert.ok(!result.stdout.includes('"handoff"'), 'no handoff is produced');
});
