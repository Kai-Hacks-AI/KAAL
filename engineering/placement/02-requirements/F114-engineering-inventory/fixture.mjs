// The shared set-up of the Cases of engineering/F114: a small repository as tracked files, and the census run over it.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
export const root = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const census = join(root, 'engineering/placement/census.mjs');
export const inventoryPath = join(root, 'engineering/placement/inventory.json');
export const repo = (files) => {
  const dir = mkdtempSync(join(tmpdir(), 'census-'));
  for (const [f, body] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), body); }
  execFileSync('git', ['-C', dir, 'init', '-q']);
  execFileSync('git', ['-C', dir, 'add', '-A']);
  return dir;
};
// engineering/a is run by a workflow and a package.json script; b is read by a; core shares one of its two files with a package; R.md is a loose file.
export const FILES = {
  'engineering/a/x.mjs': 'export const a = 1;\n',
  'engineering/b/doc.md': 'b\n',
  'engineering/core/f1.md': 'same\n',
  'engineering/core/f2.md': 'only here\n',
  'engineering/R.md': 'loose\n',
  'packages/kaal-x/payload/f1.md': 'same\n',
  'packages/kaal-x/payload/f3.md': 'only there\n',
  '.github/workflows/ci.yml': 'run: node engineering/a/x.mjs\n',
  'package.json': '{ "scripts": { "t": "node engineering/a/x.mjs" } }\n',
  'engineering/a/reads-b.mjs': "import 'fs'; // engineering/b/doc.md\n",
};
export const runCensus = (args) => {
  assert.ok(existsSync(census), 'engineering/placement/census.mjs is absent');
  const r = spawnSync(process.execPath, [census, ...args], { encoding: 'utf8' });
  let json; try { json = JSON.parse(r.stdout); } catch { json = undefined; }
  return { code: r.status, out: r.stdout.trim(), json };
};
export const entry = (json, folder) => json.folders.find((f) => f.folder === folder);
export const inventory = () => { assert.ok(existsSync(inventoryPath), 'engineering/placement/inventory.json is absent'); return JSON.parse(readFileSync(inventoryPath, 'utf8')); };
