// Case review/T2017 tests: review/F42. The ability is declared and nothing of the package uses it, and the authority of the other two Apps does not change.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const id = 'review/T2017';
export const tests = ['review/F42'];
export const title = 'with create-tags declared, no script of the package names an operation that creates, updates or deletes a tag or a ref, and the Inspector and the Approver hold the abilities they held';
const root = fileURLToPath(new URL('../../', import.meta.url));

export async function run() {
  const publisher = new URL('13-source/github-apps/publisher.json', pathToFileURL(root));
  assert.ok(existsSync(publisher), 'missing: 13-source/github-apps/publisher.json');
  assert.ok(JSON.parse(readFileSync(publisher, 'utf8')).abilities.includes('create-tags'), 'missing: create-tags in the abilities of the Publisher');
  const OPS = /createTag|createRef|updateRef|deleteRef|git\/refs|git\/tags|createRelease|deleteTag|push\s+--tags|tag\s+-[adf]\b/;
  const scripts = [];
  const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== 'node_modules') walk(p); } else if (/\.mjs$/.test(n)) scripts.push(p); } };
  walk(fileURLToPath(new URL('13-source/', pathToFileURL(root))));
  for (const f of scripts) assert.equal(OPS.test(readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '')), false, `${f.slice(root.length)} names an operation on a tag or a ref`);
  const { readDeclaration } = await import(new URL('13-source/scripts/judge-app.mjs', pathToFileURL(root)).href);
  const read = (file, app) => readDeclaration(readFileSync(new URL(`13-source/github-apps/${file}`, pathToFileURL(root)), 'utf8'), app);
  assert.deepEqual([...read('inspector.json', 'inspector').declaration.abilities].sort(), ['post-checks', 'read-checks', 'read-contents', 'read-pull-requests'], 'the Inspector holds what it held');
  assert.ok(read('approver.json', 'approver').declaration.abilities.includes('approve-pull-requests'), 'the Approver holds what it held');
}
