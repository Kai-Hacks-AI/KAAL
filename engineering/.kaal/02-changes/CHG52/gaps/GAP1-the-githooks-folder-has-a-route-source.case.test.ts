/*---
id: TC646
guid: 7d7577a6-a161-4489-bd0a-02d7d7785043
verifies: [ccda6510-5ada-4fd1-b9cf-fee12f7d4387]
---*/
// Change Test Case of CHG52: it dies with the Change. The source is read as files.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const active = (text: string) => text.split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);

for (const [folder, name] of [['githooks', 'release.githooks.conf']]) {
  test('GAP1: ' + name + ' holds exactly the wire route and the sync route', () => {
    const f = repo + 'engineering/13-source/' + folder + '/config/' + name;
    assert.ok(existsSync(f), name + ' exists');
    assert.deepEqual(active(readFileSync(f, 'utf8')), ['any -> wire/* -> main', 'main -> kaal/**']);
  });
}
