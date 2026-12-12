/*---
id: TC704
guid: df4e7f9b-fdea-417f-a491-5a44c67bf17d
verifies: [b473360e-6dc2-4dda-a0c2-4be2985c24df]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG13. It tests the delta and neither runs nor reads another Case.
// Pass criterion: the script exists as erasable TypeScript under 13-source/skills/kaal-tests/scripts, the flat skills/ source folder at the package root is gone, and the consumer AGENTS.md source links to the installed Skill and carries no development content.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('GAP1: sources moved under 13-source and the consumer AGENTS.md is its own file', () => {
  assert.ok(existsSync(join(pkg, '13-source', 'skills', 'kaal-tests', 'scripts', 'kaal-tests.ts')), 'the script is TypeScript source under 13-source');
  assert.ok(!existsSync(join(pkg, 'skills')), 'the flat skills/ source folder is gone');
  const source = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).kaalBuild?.agents?.source;
  assert.ok(source && existsSync(join(pkg, source)), 'the consumer AGENTS.md source is declared');
  const text = readFileSync(join(pkg, source), 'utf8');
  assert.match(text, /\]\([^)]*SKILL\.md\)/, 'it links to the installed Skill');
  assert.doesNotMatch(text, /02-changes|13-source|backlog/i, 'it carries no development content');
});
