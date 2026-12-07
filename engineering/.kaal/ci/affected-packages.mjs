// Engineering CI (CHG3): which packages does a pull request touch?
//   node affected-packages.mjs <changed-paths-file> <root>
// Prints, once each and sorted, the name of every packages/<name> that a changed path is in and whose folder exists under <root>.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const [, , file, root] = process.argv;
if (!file || !root) { console.error('usage: affected-packages.mjs <changed-paths-file> <root>'); process.exit(3); }
const names = new Set();
for (const line of readFileSync(file, 'utf8').split('\n')) {
  const m = /^packages\/([^/]+)\/.+/.exec(line.trim());
  if (m && existsSync(join(root, 'packages', m[1])) && statSync(join(root, 'packages', m[1])).isDirectory()) names.add(m[1]);
}
for (const n of [...names].sort()) console.log(n);
