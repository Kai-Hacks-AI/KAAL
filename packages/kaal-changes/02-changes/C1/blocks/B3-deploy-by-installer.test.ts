/*---
id: T-B3
guid: ba360710-2677-47dd-bfad-b952737e83b1
verifies: [a14ad3b3-ed91-4a6a-8a27-8020263d04df, ad015fdf-2be2-4b16-ab5f-7c46ef964e02]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// The block is dumb; this Case is its evidence. RED while the need is unmet. It passes when: A consumer gets the shipped Skill deployed and reachable from its agent instructions, with no kaal-changes-specific installer code.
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

test('B3: a consumer gets the skill deployed and reachable, with no kaal-changes installer code', () => {
  const skill = join(repo, 'engineering', '.kaal', 'kaal-changes', 'SKILL.md');
  assert.ok(existsSync(skill), 'the shipped skill is deployed in the consumer');
  const agents = readFileSync(join(repo, 'engineering', 'AGENTS.md'), 'utf8');
  assert.match(agents, /\.kaal\/kaal-changes\/SKILL\.md/, 'the consumer agent instructions point to the skill');
  const source = join(pkg, '13-source');
  const installers = existsSync(source) ? files(source).filter((f) => /(^|[\\/])init\.[jt]s$/.test(f)) : [];
  assert.deepEqual(installers, [], 'kaal-changes ships no installer code of its own');
});
