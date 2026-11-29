// Case engineering/T1874 tests: engineering/F113
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fixture, tool } from './fixture.mjs';
export const id = 'engineering/T1874';
export const tests = ['engineering/F113'];
export const title = 'check-references lists the files outside a package that reach into it by path, and not imports by name, the package\'s own files, other packages or Markdown; it ends non-zero when it finds any';
export async function run() {
  const files = { 'packages/kaal-x/package.json': '{}', 'packages/kaal-x/lib/a.mjs': "import { b } from '../../kaal-x/lib/b.mjs';", 'packages/kaal-y/code.mjs': "import { z } from '../kaal-x/lib/z.mjs';", 'packages/kaal-y/byname.mjs': "import { q } from 'kaal-x'; import { r } from 'kaal-x/lib/r.mjs';", 'packages/kaal-xy/other.mjs': "import { o } from '../kaal-xy/o.mjs'; // packages/kaal-xy/o.mjs", 'engineering/data.json': '{ "path": "packages/kaal-x/skills/k/scripts/s.mjs" }', '.github/workflows/ci.yml': 'run: node packages/kaal-x/bin/x.mjs', 'docs/note.md': 'see packages/kaal-x/lib/a.mjs' };
  const dir = fixture(Object.keys(files));
  for (const [f, body] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), `${body}\n`); }
  execFileSync('git', ['-C', dir, 'add', '-A']);
  const r = tool('check-references.mjs', [dir, 'packages/kaal-x']);
  assert.equal(r.code, 1, `a package that is reached into does not end non-zero: ${r.out}`);
  assert.deepEqual([...new Set(r.json.references.map((x) => x.file))].sort(), ['.github/workflows/ci.yml', 'engineering/data.json', 'packages/kaal-y/code.mjs'], 'the files that reach in are not the expected ones');
  const kind = Object.fromEntries(r.json.references.map((x) => [x.file, x.consumption]));
  assert.deepEqual(kind, { '.github/workflows/ci.yml': 'operational', 'engineering/data.json': 'operational', 'packages/kaal-y/code.mjs': 'development' }, 'a reference does not say development or operational');
  assert.deepEqual(r.json.byName.map((x) => x.file), ['packages/kaal-y/byname.mjs'], 'imports by name are not listed apart');
  assert.ok(r.json.references.every((x) => Number.isInteger(x.line) && x.line >= 1), 'a reference does not say its line');
  const none = tool('check-references.mjs', [dir, 'packages/kaal-y']);
  assert.equal(none.code, 0, `a package nothing reaches into is faulted: ${none.out}`);
  assert.deepEqual(none.json.references, []);
  assert.equal(tool('check-references.mjs', ['/nonexistent/folder', 'packages/kaal-x']).code, 2, 'an unreadable repository is not UNKNOWN');
}
