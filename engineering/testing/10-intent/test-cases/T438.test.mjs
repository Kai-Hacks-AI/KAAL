// Case testing/T438 tests: testing/I55, testing/F186
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const ET = process.env.KAAL_TESTING_DIR ? resolve(process.env.KAAL_TESTING_DIR) : join(repo, 'engineering/testing');
const norm = (s) => s.replace(/\r\n/g, '\n');
const draft = (name) => norm(readFileSync(join(repo, 'engineering/testing/01-changes/C87-glob-advisory/interface.md'), 'utf8'))
  .split(new RegExp(`^## Draft of ${name.replace('.', '\\.')}$`, 'm'))[1]
  .match(/^`````\n([\s\S]*?)\n`````$/m)[1];
const PLACED = {
  'I55.md': '10-intent/I55-glob-advisory',
  'F186.md': '11-requirements/F186-lock-glob-outside-advisory',
};

export const id = 'testing/T438';
export const tests = ['testing/I55', 'testing/F186'];
export const title = 'testing/I55 and testing/F186 each say what the draft says: the coverage tooling resolves no glob inside the advisory range, and the lock is the evidence';

export async function run() {
  for (const [file, folder] of Object.entries(PLACED)) {
    const real = join(ET, folder, file);
    assert.ok(existsSync(real), `${file} is absent`);
    const text = norm(readFileSync(real, 'utf8'));
    assert.equal(text, `${draft(file)}\n`, `${file} differs from the draft`);
    assert.match(text, new RegExp(`^id: testing/${file.replace('.md', '')}$`, 'm'));
  }
}
