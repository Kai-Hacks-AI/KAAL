// Case testing/T427 tests: testing/I53
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const ET = process.env.KAAL_TESTING_DIR ? resolve(process.env.KAAL_TESTING_DIR) : join(repo, 'engineering/testing');
const norm = (s) => s.replace(/\r\n/g, '\n');
const draft = (name) => norm(readFileSync(join(repo, 'engineering/testing/01-changes/C85-declared-interfaces/interface.md'), 'utf8'))
  .split(new RegExp(`^## Draft of ${name.replace('.', '\\.')}$`, 'm'))[1]
  .match(/^`````\n([\s\S]*?)\n`````$/m)[1];
const PLACED = {
  'I53.md': '10-intent/I53-declared-interfaces',
  'F178.md': '11-requirements/F178-interfaces-declaration',
  'F179.md': '11-requirements/F179-interfaces-hold',
  'F180.md': '11-requirements/F180-case-fingerprints',
  'F181.md': '11-requirements/F181-run-facts',
  'N39.md': '11-requirements/N39-interfaces-abstract',
  'A64.md': '12-architecture/A64-interfaces',
};

export const id = 'testing/T427';
export const tests = ['testing/I53', 'testing/F178', 'testing/F179', 'testing/F180', 'testing/F181', 'testing/N39', 'testing/A64'];
export const title = 'testing/I53 and the elements that answer it (F178 to F181, N39, A64) each say what the draft says: consumers rely on declared interfaces, each proven on the package, naming no consumer and deciding nothing';

export async function run() {
  for (const [file, folder] of Object.entries(PLACED)) {
    const real = join(ET, folder, file);
    assert.ok(existsSync(real), `${file} is absent`);
    const text = norm(readFileSync(real, 'utf8'));
    assert.equal(text, `${draft(file)}\n`, `${file} differs from the draft`);
    assert.match(text, new RegExp(`^id: testing/${file.replace('.md', '')}$`, 'm'));
  }
}
