#!/usr/bin/env node
// The README.md and AGENTS.md of a KAAL product, checked in the repository and in the packed artifact, and the comprehension of an agent scored against the product's answer key (engineering/C50).
import { readFileSync, existsSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const option = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
const unreadable = (m) => { console.error(`cannot read: ${m}`); process.exit(2); };
const std = JSON.parse(readFileSync(join(here, 'standard.json'), 'utf8'));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// a name counts as a word, not as a part of a longer name
const names = (text, name) => new RegExp(`(^|[^A-Za-z0-9_-])${esc(name)}($|[^A-Za-z0-9_-])`).test(text);
const chaptersOf = (text) => [...text.matchAll(/^##\s+(.+?)\s*$/gm)].map((m) => m[1]);

function entryPoints(pkg, dir) {
  const eps = [];
  if (pkg.bin) eps.push(...(typeof pkg.bin === 'string' ? [pkg.name] : Object.keys(pkg.bin)));
  if (pkg.exports && typeof pkg.exports === 'object') eps.push(...Object.keys(pkg.exports).filter((k) => k !== '.' && k !== './package.json').map((k) => k.replace(/^\.\//, '')));
  const skills = join(dir, 'skills');
  if (existsSync(skills)) eps.push(...readdirSync(skills, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name));
  return [...new Set(eps)];
}

function faultsOf(docs, entries, where) {
  const faults = [];
  for (const [file, kind] of [['README.md', 'readme'], ['AGENTS.md', 'agents']]) {
    if (docs[file] === undefined) { faults.push(`${where}: ${file} is missing`); continue; }
    const have = chaptersOf(docs[file]);
    for (const c of std[kind]) if (!have.includes(c)) faults.push(`${where}: ${file} lacks the chapter "${c}"`);
  }
  const all = Object.values(docs).join('\n');
  if (Object.keys(docs).length) for (const e of entries) if (!names(all, e)) faults.push(`${where}: the public entry point "${e}" is named in neither document`);
  // a bullet of "What it can do" or "Discover" that names an entry point this ${where} does not ship is stale
  for (const n of leadingNames(all)) if (!entries.includes(n)) faults.push(`${where}: the documents name "${n}", which the ${where === 'repository' ? 'package' : 'artifact'} does not ship`);
  return faults;
}

function check(dir, tgz) {
  if (!existsSync(join(dir, 'package.json'))) unreadable(`${dir} holds no package.json`);
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const entries = entryPoints(pkg, dir);
  const doc = (f) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), 'utf8') : undefined);
  const repo = { 'README.md': doc('README.md'), 'AGENTS.md': doc('AGENTS.md') };
  for (const k of Object.keys(repo)) if (repo[k] === undefined) delete repo[k];
  const faults = faultsOf(repo, entries, 'repository');
  if (tgz) {
    if (!existsSync(tgz)) unreadable(`${tgz} does not exist`);
    const w = mkdtempSync(join(tmpdir(), 'readiness-'));
    try {
      const r = spawnSync('tar', ['-xzf', tgz, '-C', w], { encoding: 'utf8' });
      if (r.status !== 0) unreadable(`${tgz} is not a tarball`);
      const packed = {};
      for (const f of ['README.md', 'AGENTS.md']) { const p = join(w, 'package', f); if (existsSync(p)) packed[f] = readFileSync(p, 'utf8'); }
      // the artifact is judged against what the artifact ships: its own package.json and its own skills
      if (!existsSync(join(w, 'package', 'package.json'))) unreadable(`${tgz} holds no package/package.json`);
      const shipped = entryPoints(JSON.parse(readFileSync(join(w, 'package', 'package.json'), 'utf8')), join(w, 'package'));
      faults.push(...faultsOf(packed, shipped, 'packed artifact'));
      for (const f of Object.keys(packed)) if (repo[f] !== undefined && repo[f] !== packed[f]) faults.push(`packed artifact: ${f} and the repository's ${f} differ`);
    } finally { rmSync(w, { recursive: true, force: true }); }
  }
  return { faults, entries };
}

function leadingNames(text) {
  const out = [];
  const parts = text.split(/^##\s+/m).slice(1);
  for (const part of parts) {
    const title = part.split('\n', 1)[0].trim();
    if (!['What it can do', 'Discover'].includes(title)) continue;
    for (const m of part.matchAll(/^[-*]\s+`([^`]+)`/gm)) out.push(m[1]);
  }
  return out;
}

function score(answerFile, keyFile) {
  if (!existsSync(answerFile)) unreadable(`${answerFile} does not exist`);
  if (!existsSync(keyFile)) unreadable(`${keyFile} does not exist`);
  const answer = readFileSync(answerFile, 'utf8').toLowerCase();
  const key = JSON.parse(readFileSync(keyFile, 'utf8'));
  const has = (t) => answer.includes(t.toLowerCase());
  const word = (t) => new RegExp(`(^|[^a-z0-9_-])${esc(t.toLowerCase())}($|[^a-z0-9_-])`).test(answer);
  const faults = [];
  for (const dim of std.dimensions) {
    const d = key[dim];
    if (!d) { faults.push(`the key has no "${dim}" dimension`); continue; }
    const stated = d.facts.filter((f) => f.any.some((t) => (/^[a-z0-9_-]+$/i.test(t) ? word(t) : has(t))));
    if (stated.length < d.min) faults.push(`${dim}: ${stated.length} of the ${d.min} facts needed are stated (missing: ${d.facts.filter((f) => !stated.includes(f)).map((f) => f.id).join(', ')})`);
  }
  for (const w of key.wrong ?? []) if (has(w)) faults.push(`wrong claim asserted: "${w}"`);
  return faults;
}

try {
  if (argv.includes('--check')) {
    const dir = option('--check');
    const { faults, entries } = check(dir, option('--packed'));
    const unique = [...new Set(faults)];
    if (!unique.length) { console.log(`the documents of ${dir} meet the standard for ${entries.length} public entry points`); process.exit(0); }
    for (const f of unique) console.log(f);
    process.exit(1);
  }
  if (argv.includes('--score')) {
    const faults = score(option('--score'), option('--key'));
    if (!faults.length) { console.log('the answer states every dimension of the key and asserts no wrong claim'); process.exit(0); }
    for (const f of faults) console.log(f);
    process.exit(1);
  }
  console.error('usage: product-readiness.mjs --check <directory> [--packed <tarball.tgz>] | --score <answer> --key <readiness-key.json>');
  process.exit(2);
} catch (e) { if (e && e.code === 'ENOENT') unreadable(e.message); throw e; }
