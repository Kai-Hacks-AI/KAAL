// Case testing/T434 tests: testing/F182
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const load = (path) => import(pathToFileURL(join(pkg, path)).href);

const file = (extra) => `export const id = 'x/T1';\nexport const tests = ['x/F1'];\n${extra}\nexport async function run() {}\n`;
const FIXTURES = {
  none: [file(''), null, false],
  one: [file("export const platforms = ['win32'];"), ['win32'], false],
  two: [file('export const platforms = ["linux", \'darwin\'];'), ['linux', 'darwin'], false],
  empty: [file('export const platforms = [];'), null, true],
  notNames: [file("export const platforms = ['Win 32'];"), null, true],
  notList: [file("export const platforms = 'win32';"), null, true],
  repeated: [file("export const platforms = ['linux', 'linux'];"), null, true],
  twice: [file("export const platforms = ['linux'];\nexport const platforms = ['win32'];"), null, true],
  inComment: [file("// export const platforms = ['win32'];\nconst note = \"export const platforms = ['win32']\";"), null, false],
};

export const id = 'testing/T434';
export const tests = ['testing/F182'];
export const title = 'testing/F182 a Case declares platforms as a list of names that is read as data, an absent declaration means all, and a doubtful one is a finding and never narrows where the Case runs';

export async function run() {
  const { collectCases, readCase } = await load('lib/cases.mjs');
  const root = mkdtempSync(join(tmpdir(), 'kaal-c86-decl-'));
  try {
    for (const [name, [text, want, finding]] of Object.entries(FIXTURES)) {
      const dir = join(root, name);
      mkdirSync(dir);
      writeFileSync(join(dir, 'T1.test.mjs'), text);
      const { cases, findings } = await collectCases(dir);
      assert.equal(cases.length, 1, `${name}: the Case is not listed`);
      assert.ok('platforms' in cases[0], `${name}: the listed Case has no platforms`);
      assert.deepEqual(cases[0].platforms, want, `${name}: platforms is not ${JSON.stringify(want)}`);
      assert.deepEqual(findings.filter((f) => f.kind === 'invalid-platforms').map((f) => f.files), finding ? [['T1.test.mjs']] : [], `${name}: the invalid-platforms finding is not ${finding ? 'raised' : 'absent'}`);
    }
    assert.deepEqual(readCase(FIXTURES.one[0]).platforms, ['win32'], 'readCase does not read the declaration');
    assert.equal(readCase(FIXTURES.none[0]).platforms, null);
  } finally { rmSync(root, { recursive: true, force: true }); }
}
