/*---
id: TC1
guid: c9c8d842-d5b7-48e8-accd-f277cc061587
verifies: [e96794de-0d80-46bd-a16f-7915ce22369d]
---*/
// Permanent requirement Test Case (structure and the worked example run for real, never wording): the What through the public interface only. It stays when the architecture changes. Imports nothing outside node:*. RED today: kaal-controls does not exist.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

/** The command runs in its own process: a test runner's context must not leak into it. */
function cleanEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  return env;
}


const root = join(import.meta.dirname, '..');
const skillDir = join(root, '13-source', 'skills', 'kaal-controls');
const cli = join(root, 'dist', 'skills', 'kaal-controls', 'scripts', 'kaal-controls.js');

test('TC1: the Skill is well formed, has a section for each of the four control types, and its worked example runs to PASS, FAIL and UNKNOWN', () => {
  const skill = join(skillDir, 'SKILL.md');
  assert.ok(existsSync(skill), 'the Skill exists');
  const text = readFileSync(skill, 'utf8');
  const front = /^---\nname: kaal-controls\ndescription: (.+)\n---\n/.exec(text);
  assert.ok(front, 'frontmatter names the Skill kaal-controls and gives a description');
  const sections = new Map<string, string>();
  for (const m of text.matchAll(/^## (direct|prevent|detect|correct)\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/gim)) sections.set(m[1].toLowerCase(), m[2].trim());
  for (const type of ['direct', 'prevent', 'detect', 'correct']) {
    assert.ok((sections.get(type) ?? '').length > 0, `a section for ${type} has a body`);
  }
  assert.ok(existsSync(cli), 'the built command exists to run the worked example');
  const example = join(skillDir, 'references', 'worked-example');
  const expected: Array<[string, string, number]> = [['pass.json', 'PASS', 0], ['fail.json', 'FAIL', 1], ['unknown.json', 'UNKNOWN', 2]];
  for (const [file, outcome, exit] of expected) {
    assert.ok(existsSync(join(example, file)), `${file} exists`);
    const r = spawnSync('node', [cli, 'detect', 'required'], { encoding: 'utf8', input: readFileSync(join(example, file), 'utf8'), env: cleanEnv() });
    assert.equal(r.status, exit, `${file} exits ${exit}`);
    assert.equal(JSON.parse(r.stdout.trim()).outcome, outcome, `${file} is ${outcome}`);
  }
});
