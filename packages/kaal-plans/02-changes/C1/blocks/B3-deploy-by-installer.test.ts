/*---
id: T-B3
guid: 1f68c4d1-2b52-4a91-bf67-948429ed5e93
verifies: [0a0326e3-33a1-473c-aebc-ddb7546f3046, f6cde729-33cb-4ea1-ab1c-491941284b6e]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// RED while the need is unmet. Met when: A consumer gets the shipped Skill deployed and reachable from its agent instructions, with no kaal-plans-specific installer code.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const repo = join(pkg, '..', '..');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test('B3: a consumer gets the skill deployed and reachable, with no kaal-plans installer code', () => {
  const skill = join(repo, 'engineering', '.kaal', 'kaal-plans', 'SKILL.md');
  assert.ok(existsSync(skill), 'the shipped skill is deployed in the consumer');
  const agents = readFileSync(join(repo, 'engineering', 'AGENTS.md'), 'utf8');
  assert.match(agents, /\.kaal\/kaal-plans\/SKILL\.md/, 'the consumer agent instructions point to the skill');
  const source = join(pkg, '13-source');
  const installers = existsSync(source) ? files(source).filter((f) => /(^|[\\/])init\.[jt]s$/.test(f)) : [];
  assert.deepEqual(installers, [], 'kaal-plans ships no installer code of its own');
});
