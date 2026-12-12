/*---
id: TC650
guid: 74833998-abbb-4e5a-b5dd-b2564529f541
verifies: [015e123d-d877-4ce2-ab96-a0de63a5d9af]
---*/
// Change Test Case of CHG54: it dies with the Change. The sources are read as files; the packages are listed from the folder.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const active = (text: string) => text.split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
const packages = readdirSync(repo + 'packages', { withFileTypes: true }).filter((d) => d.isDirectory() && d.name.startsWith('kaal-')).map((d) => d.name);

test('GAP1: there are packages to route', () => { assert.ok(packages.length >= 10); });
for (const pkg of packages) {
  test('GAP1: ' + pkg + ' has a source with exactly the shipping route, the eval route of its capability and the SYNC route', () => {
    const cap = pkg.replace(/^kaal-/, '');
    const f = repo + 'engineering/13-source/packages/config/release.' + pkg + '.conf';
    assert.ok(existsSync(f), 'release.' + pkg + '.conf exists');
    assert.deepEqual(active(readFileSync(f, 'utf8')), ['any -> kaal/' + cap + '/* -> main', 'any -> eval/' + cap + ' -> main', 'main -> kaal/*/*']);
  });
}
