// Case controls/T1959 tests: controls/F258
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const refs = join(pkg, 'skills/kaal-controls/references');
export const id = 'controls/T1959';
export const tests = ['controls/F258'];
export const title = 'red-list.md states the format kaal-controls/red-list@1 with its example, says the kind is the file and never a field, names no kind, record or path, and has an example that follows the format';
export async function run() {
  assert.ok(existsSync(join(refs, 'red-list.md')), 'references/red-list.md is absent');
  const doc = readFileSync(join(refs, 'red-list.md'), 'utf8');
  assert.ok(doc.includes('`kaal-controls/red-list@1`'), 'it does not name the schema `kaal-controls/red-list@1` in the text');
  for (const w of ['schema', 'entries', 'id', 'reference']) assert.ok(doc.includes(`\`${w}\``), `it does not name \`${w}\``);
  assert.match(doc, /kind of a list is the file/i, 'it does not say the kind of a list is the file');
  assert.match(doc, /never a field/i, 'it does not say the kind is never a field');
  assert.match(doc, /no schema name per kind/i, 'it does not say there is no schema name per kind');
  assert.doesNotMatch(doc, /\b(planned|known|accepted|regression|PLAN)\b/, 'it names a kind or a PLAN');
  assert.doesNotMatch(doc, /\b[CITF]\d{2,}\b|\bCTL\d+\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai/, 'it names a record, a control or a path of this repository');
  const blocks = [...doc.matchAll(/```json\n([\s\S]*?)```/g)];
  assert.equal(blocks.length, 1, `it holds ${blocks.length} JSON examples, not one`);
  const ex = JSON.parse(blocks[0][1]);
  assert.deepEqual(Object.keys(ex).sort(), ['entries', 'schema'], 'the example has fields other than schema and entries');
  assert.equal(ex.schema, 'kaal-controls/red-list@1');
  assert.ok(Array.isArray(ex.entries) && ex.entries.length >= 2, 'the example has fewer than two entries');
  for (const e of ex.entries) {
    assert.deepEqual(Object.keys(e).sort(), ['id', 'reference'], 'an entry has fields other than id and reference');
    assert.ok(typeof e.id === 'string' && e.id !== '' && typeof e.reference === 'string' && e.reference !== '', 'an entry has an empty or non-string field');
  }
  assert.equal(new Set(ex.entries.map((e) => e.id)).size, ex.entries.length, 'the example repeats an id');
}
