#!/usr/bin/env node
// The files the kaal-core tarball must hold: written and checked from a dry run of `npm pack`, so a Change that adds,
// renames or removes a shipped file sees it before the push and not only in Acceptance (engineering/C49).
//   node engineering/acceptance/tarball-list.mjs --check   exit 0 equal, 1 the files added and removed, 2 the dry run is unreadable
//   node engineering/acceptance/tarball-list.mjs --write   write the sorted list from the dry run
// Options: --list <file> (default tarball-list.json beside this file), --dry-run-output <file> (default: run the dry run in packages/kaal-core, after its build).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const option = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
const mode = argv.find((a) => a === '--check' || a === '--write');
const listFile = option('--list') ?? join(here, 'tarball-list.json');
const dryFile = option('--dry-run-output');

function dryRun() {
  try {
    const text = dryFile
      ? readFileSync(dryFile, 'utf8')
      : (() => {
          const r = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: resolve(here, '../../packages/kaal-core'), encoding: 'utf8' });
          if (r.status !== 0) throw new Error(r.stderr || `npm pack exited ${r.status}`);
          return r.stdout;
        })();
    const files = JSON.parse(text)[0].files.map((f) => `package/${f.path}`);
    if (!files.length) throw new Error('the dry run lists no file');
    return [...new Set(files)].sort();
  } catch (e) {
    console.error(`cannot read the dry run of kaal-core (build it first: npm run build in packages/kaal-core): ${e instanceof SyntaxError ? 'the output is not the JSON of npm pack' : e.message}`);
    process.exit(2);
  }
}

if (!mode) { console.error('usage: tarball-list.mjs --check | --write [--list <file>] [--dry-run-output <file>]'); process.exit(2); }
const packed = dryRun();
if (mode === '--write') {
  writeFileSync(listFile, `${JSON.stringify(packed, null, 2)}\n`);
  console.log(`wrote ${packed.length} files to ${listFile}`);
  process.exit(0);
}
const listed = JSON.parse(readFileSync(listFile, 'utf8'));
const added = packed.filter((f) => !listed.includes(f));
const removed = listed.filter((f) => !packed.includes(f));
if (!added.length && !removed.length) { console.log(`the list holds the ${packed.length} files of the tarball`); process.exit(0); }
for (const f of added) console.log(`added to the tarball, not in the list: ${f}`);
for (const f of removed) console.log(`in the list, not in the tarball: ${f}`);
console.log('If the change is intended: node engineering/acceptance/tarball-list.mjs --write, and commit the list.');
process.exit(1);
