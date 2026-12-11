/*---
id: TC627
guid: df7c2b1b-a229-465e-9b2d-072ad465bb03
verifies: [59fa6fd8-4231-4d7c-8a19-6cfd54c6eec1]
---*/
// Change Test Case of CHG42: it dies with the Change.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const workflow = readFileSync(join(repo, 'engineering/.kaal/wiring/workflows/kaal-releases.yml'), 'utf8');
const header = workflow.split('\n').filter((l) => l.startsWith('#')).join('\n');

test('GAP1: the header does not call the route row not required', () => {
  assert.doesNotMatch(header, /route[^\n]*not required|not required[^\n]*route/i);
});

test('GAP1: the header states that the default-branch ruleset requires the row', () => {
  assert.match(header, /route[^\n]*required by the (default-branch )?ruleset|ruleset[^\n]*requires[^\n]*route/i);
});

test('GAP1: the row itself is unchanged: the line script still runs from the main checkout', () => {
  assert.match(workflow, /bash main-checkout\/engineering\/\.kaal\/wiring\/workflows\/route-line\.sh main-checkout/);
  assert.match(workflow, /ref: main\n\s+path: main-checkout/);
});
