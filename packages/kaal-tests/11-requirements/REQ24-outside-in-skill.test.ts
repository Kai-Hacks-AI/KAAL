/*---
id: TC711
guid: c1076c8d-eccd-497c-babf-c4b1d5a1584e
verifies: [085b707c-d79a-4dc8-a665-5bad0e337736]
---*/
// Target Case: lives in the enduring solution. Written first and RED.
// Pass criterion: SKILL.md names no command of the package and its last non-empty line points to the scripts/ directory; scripts/AGENTS.md exists in the source and carries the commands.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const bin = () => join(pkg, '13-source', Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0].replace(/\.js$/, '.ts'));
const cli = (args: string[], cwd?: string) => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), ...args], { encoding: 'utf8', env, cwd });
  let out: any;
  try { out = JSON.parse(r.stdout); } catch { out = undefined; }
  return { status: r.status, out };
};
const put = (root: string, path: string, text: string) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); };
const body = "import {test} from 'node:test';test('x',()=>{});\n";

test('REQ24: the Skill stands without commands and points to scripts/', () => {
  const skill = join(pkg, '13-source', 'skills', 'kaal-tests');
  const text = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  assert.doesNotMatch(text, /kaal-tests\s+(verify|run|init|observe|check-test-cases)\b/, 'no command is named');
  const last = text.trim().split('\n').pop() ?? '';
  assert.match(last, /scripts\//, 'the last line points to scripts/');
  const agents = join(skill, 'scripts', 'AGENTS.md');
  assert.ok(existsSync(agents), 'scripts/AGENTS.md exists');
  assert.match(readFileSync(agents, 'utf8'), /verify/, 'it carries the command instructions');
});
