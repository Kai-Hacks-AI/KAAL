// Case foundation/T2236 tests: foundation/F50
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
export const id = 'foundation/T2236';
export const tests = ['foundation/F50'];
export const title = 'text it cannot read is refused by name, never guessed and never an empty success';
export async function run() {
  const { frontmatter } = await load();
  const refused = {
    'no block': 'just text\n',
    'not closed': '---\nid: a\n',
    'invalid yaml': '---\nid: [a\n---\n',
    'not a mapping': '---\n- a\n- b\n---\n',
    'anchor and alias': '---\nid: &x a\nother: *x\n---\n',
    'tag': '---\nid: !!str a\n---\n',
    'duplicate key': '---\nid: a\nid: b\n---\n',
  };
  for (const [name, text] of Object.entries(refused)) {
    const r = frontmatter(text);
    assert.equal(r.ok, false, name + ' must be refused');
    assert.equal(typeof r.refusal, 'string', name + ' names its refusal');
    assert.equal('data' in r, false, name + ' returns no data');
  }
}
