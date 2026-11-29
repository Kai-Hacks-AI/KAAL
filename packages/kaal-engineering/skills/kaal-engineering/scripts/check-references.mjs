#!/usr/bin/env node
// Lists the files outside a package that reach into it by a path (packages/<cap>/… or ../<cap>/…), in code, data and workflow files, not Markdown.
// Usage: check-references.mjs <repository> <package path, e.g. packages/kaal-x>. Prints { references, byName } as JSON.
// A reference is development (a file under packages/) or operational (anywhere else): a folder-based inventory, not proof of operational consumption. byName lists imports by package name, informational, never failing.
// Exit: 0 when no file reaches in by path, 1 when some do, 2 when the repository cannot be read.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const [repo, pkgPath] = process.argv.slice(2);
try {
  const name = pkgPath.split('/').pop();
  const byPath = new RegExp(`(?<![\\w@-])${esc(pkgPath)}/|\\.\\./${esc(name)}/`);
  const byName = new RegExp(`['"](@[\\w-]+/)?${esc(name)}(/[^'"]*)?['"]`);
  const files = execFileSync('git', ['-C', repo, 'ls-files'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter((f) => f && !f.startsWith(`${pkgPath}/`) && !/\.md$/.test(f));
  const references = [], names = [];
  for (const f of files) {
    readFileSync(join(repo, f), 'utf8').split('\n').forEach((line, i) => {
      if (byPath.test(line)) references.push({ file: f, line: i + 1, consumption: f.startsWith('packages/') ? 'development' : 'operational' });
      else if (byName.test(line)) names.push({ file: f, line: i + 1 });
    });
  }
  console.log(JSON.stringify({ references, byName: names }));
  process.exitCode = references.length ? 1 : 0;
} catch (e) {
  console.log(JSON.stringify({ verdict: 'UNKNOWN', error: String(e.message).split('\n')[0] }));
  process.exitCode = 2;
}
