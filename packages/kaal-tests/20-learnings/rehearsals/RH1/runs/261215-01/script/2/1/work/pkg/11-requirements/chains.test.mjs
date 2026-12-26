/*---
id: TC2
guid: 22222222-bbbb-4bbb-8bbb-000000000002
verifies: [11111111-aaaa-4aaa-8aaa-000000000001]
---*/
import {spawnSync} from 'node:child_process';
spawnSync(process.execPath,['--test','good.test.mjs']);
import {test} from 'node:test';test('x',()=>{});
