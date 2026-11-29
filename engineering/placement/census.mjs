#!/usr/bin/env node
// The census of engineering/: per top-level entry, its files, the files byte-equal to a file under packages/ or .kaal/, and the kinds that consume it.
// Usage: census.mjs <repository> [--against <inventory.json>]. Prints JSON. The basis is a folder reference and preliminary: a reference by path is not proof of operational consumption.
// With --against it also lists `unlisted` (a folder with no entry) and `absent` (an entry with no folder): UNKNOWN when either is not empty, PASS otherwise, never FAIL.
// Exit: 0 (no --against, or PASS), 2 (UNKNOWN, or something cannot be read).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const BASIS = 'folder reference, preliminary: a path reference is not proof of operational consumption';
const TEXT = /\.(mjs|js|json|yml|yaml|sh)$/;
const sha = (b) => createHash('sha1').update(b).digest('hex');

export function census(repo) {
  const files = execFileSync('git', ['-C', repo, 'ls-files'], { encoding: 'utf8', maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean);
  const read = (f) => { try { return readFileSync(join(repo, f)); } catch { return undefined; } };
  const products = new Map();
  for (const f of files.filter((f) => f.startsWith('packages/') || f.startsWith('.kaal/'))) {
    const b = read(f); if (!b) continue;
    const key = sha(b); const place = f.split('/').slice(0, 2).join('/');
    if (!products.has(key)) products.set(key, new Set());
    products.get(key).add(place);
  }
  const groups = new Map();
  for (const f of files.filter((f) => f.startsWith('engineering/'))) {
    const parts = f.split('/');
    const key = parts.length > 2 ? parts[1] : 'root-files';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(f);
  }
  const texts = files.filter((f) => TEXT.test(f)).map((f) => [f, read(f)?.toString('utf8') ?? '']);
  const folders = [...groups].sort(([a], [b]) => (a < b ? -1 : 1)).map(([folder, list]) => {
    const of = new Set(); let count = 0;
    for (const f of list) { const m = products.get(sha(read(f) ?? Buffer.alloc(0))); if (m) { count++; m.forEach((p) => of.add(p)); } }
    const consumers = new Set();
    if (folder !== 'root-files') {
      const needle = `engineering/${folder}/`;
      for (const [f, body] of texts) {
        if (f.startsWith(needle) || !body.includes(needle)) continue;
        const top = f.split('/');
        consumers.add(f.startsWith('.github/') ? 'workflow' : f === 'package.json' ? 'package.json' : f.startsWith('packages/') ? 'packages' : f.startsWith('.kaal/') ? '.kaal' : top[0] === 'engineering' && top.length > 2 ? `engineering/${top[1]}` : top[0]);
      }
    }
    return { folder, files: list.length, byteEqual: { count, of: [...of].sort() }, consumedBy: [...consumers].sort() };
  });
  return { basis: BASIS, folders };
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) {
  const args = process.argv.slice(2);
  const at = args.indexOf('--against');
  const repo = args.find((a, i) => a !== '--against' && args[i - 1] !== '--against');
  try {
    const out = census(repo);
    if (at >= 0) {
      const inv = JSON.parse(readFileSync(args[at + 1], 'utf8'));
      const listed = (inv.entries ?? []).map((e) => e.folder);
      const present = out.folders.map((f) => f.folder);
      out.unlisted = present.filter((f) => !listed.includes(f));
      out.absent = listed.filter((f) => !present.includes(f));
      out.verdict = out.unlisted.length || out.absent.length ? 'UNKNOWN' : 'PASS';
      process.exitCode = out.verdict === 'PASS' ? 0 : 2;
    }
    console.log(JSON.stringify(out));
  } catch (e) {
    console.log(JSON.stringify({ verdict: 'UNKNOWN', error: String(e.message).split('\n')[0] }));
    process.exitCode = 2;
  }
}
