/*---
id: TC7
guid: 618ba95a-22c0-4c97-ae15-f86993e2bada
verifies: [fb0c132d-27c9-4e26-b3a0-e7e3316ab05f]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { registryConsumer } from './fixtures/registry.ts';

test('TC7 verifies REQ6: a Skill name supplied by two packages is ambiguous until the package is named', context => {
  const consumer = registryConsumer(context, { alternative: true });
  consumer.kaal('init', '@boots-fixture/greeter');
  consumer.kaal('init', '@boots-fixture/greeter-alt');
  const target = join(consumer.consumer, '.agents', 'skills', 'greeter');

  // The bare name does not pick a package: nothing is placed and the candidates are named.
  const ambiguous = consumer.attempt('place', 'greeter', '--to', 'agents');
  assert.notEqual(ambiguous.status, 0);
  assert.match(ambiguous.stderr, /@boots-fixture\/greeter\b/);
  assert.match(ambiguous.stderr, /@boots-fixture\/greeter-alt\b/);
  assert.equal(existsSync(target), false);

  // Naming the package makes the identity deterministic.
  consumer.kaal('place', 'greeter', '--to', 'agents', '--from', '@boots-fixture/greeter-alt');
  assert.match(readFileSync(join(target, 'SKILL.md'), 'utf8'), /Alternative greeter/);
  const skills = consumer.list().entries.map((entry: { package: string; skills: { placements: object }[] }) => [entry.package, entry.skills[0].placements]);
  assert.deepEqual(skills, [
    ['@boots-fixture/greeter', { agents: 'differs', claude: 'absent' }],
    ['@boots-fixture/greeter-alt', { agents: 'same', claude: 'absent' }],
  ]);

  // The other package never overwrites a location that holds a different Skill.
  const clash = consumer.attempt('place', 'greeter', '--to', 'agents', '--from', '@boots-fixture/greeter');
  assert.notEqual(clash.status, 0);
  assert.match(readFileSync(join(target, 'SKILL.md'), 'utf8'), /Alternative greeter/);
});
