/*---
id: T-B3
guid: 174ec40f-8b06-47d7-a687-228ee70e3750
verifies: [8f9dcc2b-bee3-407d-9b66-80fd85f4b8fd]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks exactly the need the block declares; whether the need is open is this Case's outcome.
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

test('B3: a consumer gets the skill deployed and reachable, with no kaal-tests installer code', () => {
  const skill = join(repo, 'engineering', '.kaal', 'kaal-tests', 'SKILL.md');
  assert.ok(existsSync(skill), 'the shipped skill is deployed in the consumer');
  const agents = readFileSync(join(repo, 'engineering', 'AGENTS.md'), 'utf8');
  assert.match(agents, /\.kaal\/kaal-tests\/SKILL\.md/, 'the consumer agent instructions point to the skill');
  const source = join(pkg, '13-source');
  const installers = existsSync(source) ? files(source).filter((f) => /(^|[\\/])init\.[jt]s$/.test(f)) : [];
  assert.deepEqual(installers, [], 'kaal-tests ships no installer code of its own');
});
