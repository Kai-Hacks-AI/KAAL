// Case review/T2075 tests: review/F43. review/A3 and review/A5 name Controls as the owner of the three AID actors and Hosting as the owner of the GitHub mechanics, call Review the custodian of the files and make neither Review nor Release the owner of an actor; review/I9 no longer names Review as the owner of each App.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const id = 'review/T2075';
export const tests = ['review/F43'];
export const title = 'review/A3 and review/A5 give Controls as the owner of every row about the Approver, the Inspector or the Dispatcher, neither Review nor Release as its owner, name Hosting for the GitHub mechanics and Review as custodian of the files, keep the rows of the other owners, and review/I9 does not say each App Review owns';
const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (path) => { const file = new URL(path, pathToFileURL(root)); assert.ok(existsSync(file), `missing: ${path}`); return readFileSync(file, 'utf8'); };
const RECORDS = {
  A3: ['03-architecture/A3-app-authority/A3.md', [/\|\s*the App adapter\s*\|\s*Hosting\s*\|/, /\|\s*creating and installing each App[^|]*\|\s*the Owner, by hand\s*\|/]],
  A5: ['03-architecture/A5-approval/A5.md', [/\|\s*the facts \([^|]*\|\s*Hosting\s*\|/, /\|\s*creating and installing the App[^|]*\|\s*the Owner, by hand\s*\|/]],
};

export async function run() {
  for (const [name, [path, others]] of Object.entries(RECORDS)) {
    const text = read(path);
    const rows = text.split('\n').filter((l) => l.startsWith('|') && !/^\|\s*-/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim())).filter((c) => c.length >= 3 && c[0] !== 'Element');
    const about = rows.filter((c) => /\b(Approver|Inspector|Dispatcher)\b/.test(c[0]));
    assert.ok(about.length > 0, `${name}: no row about an actor`);
    for (const c of about) {
      assert.match(c[1], /\bControls\b/, `${name}: a row about an actor does not name Controls as the owner (${c[0].slice(0, 50)})`);
      assert.doesNotMatch(c[1], /\b(Review|Release)\b/, `${name}: a row about an actor still makes Review or Release its owner (${c[0].slice(0, 50)})`);
    }
    assert.match(text, /Hosting owns (every|all) GitHub mechanic/, `${name}: Hosting is not named as the owner of every GitHub mechanic`);
    assert.match(text, /\bReview\b[^.]*\bcustodian\b[^.]*until[^.]*\bControls\b/, `${name}: Review as custodian until a migration of Controls is not said`);
    assert.doesNotMatch(text, /\bReview (is|remains) the owner of the (Approver|Inspector)/, `${name}: Review is still called the owner`);
    for (const re of others) assert.match(text, re, `${name}: a row of another owner changed (${re})`);
  }
  const intent = read('01-intent/I9-apps-hold-only-their-authority/I9.md');
  assert.doesNotMatch(intent, /[Ee]ach App Review owns/, 'review/I9 still says each App Review owns');
  assert.match(intent, /Each App has one authority, declared as the abilities it needs and nothing more/, 'review/I9 does not state the authority of each App');
  assert.match(intent, /\*\*Done when\*\*/, 'review/I9 lost its Done when');
}
