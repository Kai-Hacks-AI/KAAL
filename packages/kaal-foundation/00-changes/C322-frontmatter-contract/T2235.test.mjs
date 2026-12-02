// Case foundation/T2235 tests: foundation/F49
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const LIB = join(repo, 'packages/kaal-foundation/lib/frontmatter.mjs');
const load = async () => {
  assert.ok(existsSync(LIB), 'lib/frontmatter.mjs is not delivered yet (held RED until the DO)');
  return import(LIB);
};
export const id = 'foundation/T2235';
export const tests = ['foundation/F49'];
export const title = 'the subset reads scalars, quoted strings, inline and block lists to known answers, the same for LF, CRLF and a BOM';
export async function run() {
  const { frontmatter } = await load();
  const body = 'id: foundation/C1\ntitle: "A: b"\ntags: [x, y]\nitems:\n  - a\n  - b\n';
  const want = { id: 'foundation/C1', title: 'A: b', tags: ['x', 'y'], items: ['a', 'b'] };
  for (const eol of ['\n', '\r\n']) for (const bom of ['', '﻿']) {
    const text = bom + ('---\n' + body + '---\ntext\n').replace(/\n/g, eol);
    assert.deepEqual(frontmatter(text), { ok: true, data: want, body: 'text' + eol });
  }
}
