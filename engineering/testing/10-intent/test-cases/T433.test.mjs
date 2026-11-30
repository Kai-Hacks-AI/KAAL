// Case testing/T433 tests: testing/I54
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const ET = process.env.KAAL_TESTING_DIR ? resolve(process.env.KAAL_TESTING_DIR) : join(repo, 'engineering/testing');
const norm = (s) => s.replace(/\r\n/g, '\n');
const draft = (name) => norm(readFileSync(join(repo, 'engineering/testing/01-changes/C86-case-platforms/interface.md'), 'utf8'))
  .split(new RegExp(`^## Draft of ${name.replace('.', '\\.')}$`, 'm'))[1]
  .match(/^`````\n([\s\S]*?)\n`````$/m)[1];
const PLACED = {
  'I54.md': '10-intent/I54-case-platforms',
  'F182.md': '11-requirements/F182-case-platforms-declaration',
  'F183.md': '11-requirements/F183-cases-for-a-platform',
  'F184.md': '11-requirements/F184-report-says-where-it-ran',
  'F185.md': '11-requirements/F185-observation-not-applicable',
  'A65.md': '12-architecture/A65-platforms',
};

export const id = 'testing/T433';
export const tests = ['testing/I54', 'testing/F182', 'testing/F183', 'testing/F184', 'testing/F185', 'testing/A65'];
export const title = 'testing/I54 and the elements that answer it (F182 to F185, A65) each say what the draft says: a Case declares the platforms it needs as data, a report says where it ran, and Testing places and skips nothing';

export async function run() {
  for (const [file, folder] of Object.entries(PLACED)) {
    const real = join(ET, folder, file);
    assert.ok(existsSync(real), `${file} is absent`);
    const text = norm(readFileSync(real, 'utf8'));
    assert.equal(text, `${draft(file)}\n`, `${file} differs from the draft`);
    assert.match(text, new RegExp(`^id: testing/${file.replace('.md', '')}$`, 'm'));
  }
}
