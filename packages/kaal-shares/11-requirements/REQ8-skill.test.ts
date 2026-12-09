/*---
id: TC309
guid: c7874148-f5fa-44c4-b8cf-32a51b80352f
verifies: [c7b9042c-9ca5-4578-b1b8-c11ee178498e]
---*/
// Target Case, RED until the DO ships the Skill. It checks what the Skill promises against the built package, never its wording.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { library, run, skillDir } from './skill-support.ts';

function frontmatter(text: string): Record<string, string> {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  const out: Record<string, string> = {};
  for (const line of (m?.[1] ?? '').split('\n')) { const i = line.indexOf(':'); if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
  return out;
}
function files(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' });
}

test('REQ8: the built package carries a valid, self-contained Skill beside the library', async () => {
  const dir = skillDir();
  assert.ok(dir && existsSync(join(dir, 'SKILL.md')), 'skills/kaal-shares/SKILL.md is in the built output');
  const text = readFileSync(join(dir, 'SKILL.md'), 'utf8');
  const fm = frontmatter(text);
  assert.equal(fm.name, 'kaal-shares', 'name equals the folder name');
  assert.ok(fm.description && fm.description.length <= 1024, 'description is non-empty and at most 1024 characters');
  assert.equal(files(dir).some((f) => /\.ts$/.test(f) && !/\.d\.ts$/.test(f)), false, 'no TypeScript source ships');

  const lib = await library();
  assert.ok(lib, 'the library entry exists');
  const named = [...new Set(text.match(/\b(?:createResult|exitCodeOf|outcomeOfExit|serialize|isHelpRequest|helpText|problemsOf)\b/g) ?? [])];
  assert.ok(named.length > 0, 'the Skill names the library functions a consumer calls');
  for (const fn of named) assert.equal(typeof lib[fn], 'function', fn + ' is exported by the library');
  const mentioned = [...text.matchAll(/kaal-shares (verify result|help)\b/g)].map((m) => m[1]);
  assert.ok(mentioned.includes('verify result') && mentioned.includes('help'), 'the Skill points at verify result (REQ19, formerly check) and help');
  assert.equal(run(['help']).status, 0);
  assert.equal(run(['verify', 'result', '--help']).status, 0);

  assert.equal(/@kaihacksai\/kaal-(?!shares\b)[a-z-]+|\bkaal-(?!shares\b)(?:tests|controls|guards|reviews|boots|packages|hosts|plans|changes|guides|learns)\b/.test(text), false, 'no other capability is named');
  assert.equal(/\b(?:github|git)\b/i.test(text), false, 'no Git or GitHub mechanism is named');

  const copy = join(mkdtempSync(join(tmpdir(), 'kaal-shares-skill-')), 'kaal-shares');
  cpSync(dir, copy, { recursive: true });
  for (const m of text.matchAll(/\]\((?!https?:|#|<)([^)#\s]+)/g)) assert.ok(existsSync(join(copy, m[1]!)), m[1] + ' resolves inside the copied Skill folder');
});
