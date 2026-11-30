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
  'I54.md': '10-intent/I54-run-platform',
  'F184.md': '11-requirements/F184-report-says-where-it-ran',
  'A65.md': '12-architecture/A65-platform-of-a-run',
};
const WITHDRAWN = ['11-requirements/F182-case-platforms-declaration', '11-requirements/F183-cases-for-a-platform', '11-requirements/F185-observation-not-applicable'];

export const id = 'testing/T433';
export const tests = ['testing/I54', 'testing/F184', 'testing/A65'];
export const title = 'testing/I54, F184 and A65 each say what the draft says: a Test Case is OS agnostic and a run report says where it ran; the withdrawn per-Case platform elements (F182, F183, F185) are not placed';

export async function run() {
  for (const folder of WITHDRAWN) assert.ok(!existsSync(join(ET, folder)), `${folder} is withdrawn and must not be placed`);
  for (const [file, folder] of Object.entries(PLACED)) {
    const real = join(ET, folder, file);
    assert.ok(existsSync(real), `${file} is absent`);
    const text = norm(readFileSync(real, 'utf8'));
    assert.equal(text, `${draft(file)}\n`, `${file} differs from the draft`);
    assert.match(text, new RegExp(`^id: testing/${file.replace('.md', '')}$`, 'm'));
  }
}
