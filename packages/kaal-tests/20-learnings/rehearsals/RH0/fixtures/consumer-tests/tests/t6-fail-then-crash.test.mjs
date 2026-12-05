import {test} from 'node:test';import a from 'node:assert/strict';
test('bad',()=>{a.equal(1,2);});
test('wait',()=>new Promise((r)=>setTimeout(r,300)));
setTimeout(()=>{throw new Error('late crash');},100);
