/*---
id: TC6
guid: d0827cff-6879-4e5e-a9e0-01b551b8360a
verifies: [fb0c132d-27c9-4e26-b3a0-e7e3316ab05f]
---*/
import assert from 'node:assert/strict';
import { appendFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { run } from './fixtures/boots-build.ts';
import { digest, registryConsumer } from './fixtures/registry.ts';

test('TC6 verifies REQ6: kaal knows deterministically whether a Skill is placed in .agents or .claude', context => {
  const consumer = registryConsumer(context);
  consumer.kaal('init', '@boots-fixture/greeter');
  const state = () => consumer.list().entries[0].skills[0].placements;
  assert.deepEqual(state(), { agents: 'absent', claude: 'absent' });

  consumer.kaal('place', 'greeter', '--to', 'agents');
  assert.ok(existsSync(join(consumer.consumer, '.agents', 'skills', 'greeter', 'SKILL.md')));
  assert.deepEqual(state(), { agents: 'same', claude: 'absent' });

  // The whole Skill is placed unchanged, and it still runs from there with its libs and assets.
  const installed = join(consumer.consumer, consumer.list().entries[0].skills[0].path);
  const placed = join(consumer.consumer, '.agents', 'skills', 'greeter');
  assert.equal(digest(placed), digest(installed));
  for (const part of ['SKILL.md', 'scripts/greet.mjs', 'libs/greeting.mjs', 'assets/name.txt', 'references/notes.md']) assert.ok(existsSync(join(placed, part)), part);
  assert.equal(run(process.execPath, [join(placed, 'scripts', 'greet.mjs')], consumer.consumer), 'hello from the registered fixture');

  consumer.kaal('place', 'greeter', '--to', 'claude');
  assert.deepEqual(state(), { agents: 'same', claude: 'same' });

  // A local edit is reported, never overwritten silently.
  appendFileSync(join(consumer.consumer, '.claude', 'skills', 'greeter', 'SKILL.md'), '\nlocal change\n');
  assert.deepEqual(state(), { agents: 'same', claude: 'differs' });

  // Placing again must refuse and leave the differing content exactly as the local edit left it.
  const edited = join(consumer.consumer, '.claude', 'skills', 'greeter', 'SKILL.md');
  const content = readFileSync(edited, 'utf8');
  const refused = consumer.attempt('place', 'greeter', '--to', 'claude');
  assert.notEqual(refused.status, 0);
  assert.equal(readFileSync(edited, 'utf8'), content);
  assert.deepEqual(state(), { agents: 'same', claude: 'differs' });

  rmSync(join(consumer.consumer, '.agents', 'skills', 'greeter'), { recursive: true });
  assert.deepEqual(state(), { agents: 'absent', claude: 'differs' });
});
