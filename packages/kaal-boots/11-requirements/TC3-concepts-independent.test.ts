/*---
id: TC3
guid: cf9a88dd-b034-4c08-b4d8-b41b79a7c7fd
verifies: [c8eeec80-c7e0-4717-b9e1-e3396dce3505]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { concepts, initConsumer } from './fixtures/init.ts';

test('TC3 verifies REQ3: each CASE definition states what its concept is and none is a kind of another', context => {
  const consumer = initConsumer(context);
  consumer.init();
  const { definitions } = consumer.discover();
  for (const name of concepts) {
    const text = definitions[name];
    assert.match(text, new RegExp(`^#\\s+${name}\\s*$`, 'm'), `${name} is titled`);
    assert.match(text, new RegExp(`\\bAn? ${name} is\\b`), `${name} states what it is`);
    for (const other of concepts.filter(concept => concept !== name)) {
      assert.doesNotMatch(text, new RegExp(`is (?:a|an) (?:kind|type|form|subtype) of (?:an? )?${other}`, 'i'), `${name} is not a kind of ${other}`);
    }
  }
});
