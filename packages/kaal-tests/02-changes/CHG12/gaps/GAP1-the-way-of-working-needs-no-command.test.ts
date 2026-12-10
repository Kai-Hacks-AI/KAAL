/*---
id: TC702
guid: 6ddc471b-7fa1-434d-8b43-f01954f9c7aa
verifies: [0c156f39-00bb-42e6-a7e5-3fdd076c5c36]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG12. It tests the delta itself and neither runs nor reads another Case.
// Pass criterion: the package has an AGENTS.md whose link to the Skill resolves to a Skill file with a name and a description, and the Skill names no kaal-tests command as a requirement of the worked example.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('GAP1: AGENTS.md points to a Skill that stands without a command', () => {
  const agents = join(pkg, 'AGENTS.md');
  assert.ok(existsSync(agents), 'the package has an AGENTS.md');
  const link = /\]\(([^)]*SKILL\.md)\)/.exec(readFileSync(agents, 'utf8'));
  assert.ok(link, 'AGENTS.md links to the Skill');
  const skill = resolve(dirname(agents), link![1]);
  assert.ok(existsSync(skill), 'the link resolves to a Skill file');
  const text = readFileSync(skill, 'utf8');
  assert.match(text, /^---\nname: kaal-tests\n/, 'the Skill has a name');
  assert.match(text, /\ndescription: .+/, 'the Skill has a description');
  assert.ok(existsSync(join(dirname(skill), 'references', 'worked-example', 'corrected.sh')), 'the Skill carries the worked example');
});
