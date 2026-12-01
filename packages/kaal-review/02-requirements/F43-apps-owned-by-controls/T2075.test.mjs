// Case review/T2075 tests: review/F43. review/A3 and review/A5 name Controls as the owner of the Approver and the Inspector and Hosting as the owner of the GitHub mechanics, and Review as owner of no app.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const id = 'review/T2075';
export const tests = ['review/F43'];
export const title = 'review/A3 and review/A5 each give Controls as the owner of every row about the Approver or the Inspector, Review as the owner of none, name Hosting for the GitHub mechanics, say the files stay with Review until moved, and keep the other owners they name';
const root = fileURLToPath(new URL('../../', import.meta.url));
const RECORDS = {
  'A3': ['03-architecture/A3-app-authority/A3.md', [/\|\s*the Dispatcher\s*\|\s*Release\s*\|/, /\|\s*the App adapter\s*\|\s*Hosting\s*\|/, /\|\s*creating and installing each App[^|]*\|\s*the Owner, by hand\s*\|/]],
  'A5': ['03-architecture/A5-approval/A5.md', [/\|\s*the facts \([^|]*\|\s*Hosting\s*\|/, /\|\s*what makes a SYNC clean[^|]*\|\s*Release\s*\|/, /\|\s*creating and installing the App[^|]*\|\s*the Owner, by hand\s*\|/]],
};

export async function run() {
  for (const [name, [path, others]] of Object.entries(RECORDS)) {
    const file = new URL(path, pathToFileURL(root));
    assert.ok(existsSync(file), `missing: ${path}`);
    const text = readFileSync(file, 'utf8');
    const rows = text.split('\n').filter((l) => l.startsWith('|') && !/^\|\s*-/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim())).filter((c) => c.length >= 3 && c[0] !== 'Element');
    const about = rows.filter((c) => /\b(Approver|Inspector)\b/.test(c[0]));
    assert.ok(about.length > 0, `${name}: no row about the Approver or the Inspector`);
    for (const c of about) {
      assert.doesNotMatch(c[1], /\bReview\b/, `${name}: a row about the Approver or the Inspector still makes Review the owner (${c[0].slice(0, 50)})`);
      assert.match(c[1], /\bControls\b/, `${name}: a row about the Approver or the Inspector does not name Controls as the owner`);
    }
    assert.match(text, /Hosting owns (every|all) GitHub mechanic/, `${name}: Hosting is not named as the owner of every GitHub mechanic`);
    assert.match(text, /(stay|stays|remain|remains)[^.]*\bReview\b[^.]*until[^.]*\bControls\b/, `${name}: the files staying with Review until a Change of Controls moves them is not said`);
    for (const re of others) assert.match(text, re, `${name}: a row of another owner changed (${re})`);
  }
}
