/*---
id: TC648
guid: 987917be-787c-42d4-a8a3-eb0be0c9134d
verifies: [809c68de-268f-494a-8c2b-94b957bd908b]
---*/
// Change Test Case of CHG53: it dies with the Change. The two sources are read as files.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const active = (text: string) => text.split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);

for (const [folder, name] of [['agents', 'release.agents.conf'], ['claude', 'release.claude.conf']]) {
  test('GAP1: ' + name + ' holds exactly the wire route and the sync route', () => {
    const f = repo + 'engineering/13-source/' + folder + '/config/' + name;
    assert.ok(existsSync(f), name + ' exists');
    assert.deepEqual(active(readFileSync(f, 'utf8')), ['any -> wire/* -> main', 'main -> kaal/**']);
  });
}
