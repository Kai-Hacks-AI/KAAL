/*---
id: TC41
guid: e4ed5bfe-0b6a-4558-934c-e78d577ebfd9
verifies: [e8480b11-fbd2-4e96-9cba-a5eaf55697c0]
---*/
import assert from 'node:assert/strict';
import { chmodSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { sharesConsumer } from './fixtures/shares.ts';

const entry = '- [workspace-greeting](<skills/workspace-greeting/SKILL.md>)';

test('TC41 verifies REQ14: registration keeps the text, the line ending and the mode, adds one list item at the end and is idempotent', context => {
  const consumer = sharesConsumer(context, { skill: true });
  const install = (file: string) => consumer.kaal('install', '@boots-fixture/workspace-greeting', 'workspace-greeting', '--skills-dir', 'skills', '--instructions', file);
  const cases: Array<[string, string | undefined, string]> = [
    ['no-final-newline.md', '# Title\nUse Skills.', '\n'],
    ['final-newline.md', '# Title\nUse Skills.\n', '\n'],
    ['crlf.md', '# Title\r\nUse Skills.\r\n', '\r\n'],
    ['crlf-no-final-newline.md', '# Title\r\nUse Skills.', '\r\n'],
    ['blank-line.md', '# Title\n\n', '\n'],
    ['absent.md', undefined, '\n'],
  ];
  for (const [name, original, eol] of cases) {
    const path = join(consumer.consumer, name);
    if (original !== undefined) writeFileSync(path, original);
    assert.equal(install(name).status, 0, name);
    const registered = readFileSync(path, 'utf8');
    assert.ok(registered.startsWith(original ?? ''), `${name}: the existing text stays byte for byte`);
    assert.ok(registered.endsWith(entry + eol), `${name}: one list item on its own line at the end, in the file's line ending`);
    const added = registered.slice((original ?? '').length);
    assert.equal(added.split(entry).length, 2, `${name}: the entry is registered once`);
    assert.equal(registered.replace(/\r\n/g, '').includes('\r'), false, `${name}: no stray carriage return`);
    if (eol === '\r\n') assert.equal(registered.replace(/\r\n/g, '').includes('\n'), false, `${name}: no mixed line endings`);
    assert.equal(install(name).status, 0, `${name}: again`);
    assert.equal(readFileSync(path, 'utf8'), registered, `${name}: registering again changes nothing`);
  }

  if (process.platform !== 'win32') {
    const path = join(consumer.consumer, 'mode.md');
    writeFileSync(path, '# Title\n');
    chmodSync(path, 0o640);
    assert.equal(install('mode.md').status, 0);
    assert.equal(statSync(path).mode & 0o777, 0o640, 'the file mode is kept');
  }
});
