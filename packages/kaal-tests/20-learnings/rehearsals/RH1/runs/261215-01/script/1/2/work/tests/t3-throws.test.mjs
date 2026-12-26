import {test} from 'node:test';
test('boom',()=>{throw new Error('unexpected');});
