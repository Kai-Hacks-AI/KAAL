#!/usr/bin/env node
// Lists, and with --apply does, the moves that turn a package into the layout (references/package-layout.json: homes, legacy, classify).
// Usage: layout-moves.mjs [--apply] <folder> [<template>]. Prints { moves, unplaced, conflicts } as JSON. A dry run changes nothing; --apply uses `git mv` and never overwrites.
// Exit: 0 when everything is placed, 1 when something is unplaced or in conflict, 2 when the folder or template cannot be read.
import { readFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const CONCERN = { '01-intent': ['10-intent', 'intent'], '02-requirements': ['11-requirements', 'requirements'], '03-architecture': ['12-architecture', 'architecture'], '06-defects': ['15-defects', 'defects'] };
const CASE = /(^|\/)T\d+\.(test|red)\.mjs$/;

// Pure: the template and the tracked paths of the folder, relative to it.
export function plan(template, paths) {
  const moves = [], unplaced = [], present = new Set(paths);
  for (const p of paths) {
    const [top, ...rest] = p.split('/');
    const sub = rest.join('/');
    let to;
    if (!rest.length) continue;
    if (top === '00-changes') to = `01-changes/${sub}`;
    else if (CONCERN[top]) to = CASE.test(sub) ? `${CONCERN[top][0]}/test-cases/${sub}` : `${CONCERN[top][0]}/${CONCERN[top][1]}/${sub}`;
    else if (top === '04-test') to = `13-source/unit-tests/${sub}`;
    else if (top === '05-src') {
      if (sub === 'AGENTS.md') { moves.push({ from: p, to: '13-source/AGENTS.md' }); continue; }
      const skill = /^skills\/[^/]+\/(.*)$/.exec(sub);
      if (!skill) { unplaced.push(p); continue; }
      to = skill[1].startsWith('scripts/') ? `13-source/scripts/${skill[1].slice('scripts/'.length)}` : `13-source/skill/${skill[1]}`;
    } else if (typeof template.homes?.[top] === 'string') to = `${template.homes[top]}/${sub}`;
    else if (template.homes?.[top] || template.classify?.includes(top) || !template.folders.some((f) => f.name === top)) { unplaced.push(p); continue; }
    else continue;
    moves.push({ from: p, to });
  }
  const seen = new Set(), conflicts = [];
  for (const m of moves) { if (present.has(m.to) || seen.has(m.to)) conflicts.push(m); else seen.add(m.to); }
  return { moves: moves.filter((m) => !conflicts.includes(m)), unplaced, conflicts };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const apply = args[0] === '--apply';
  const [folder, templatePath] = args.slice(apply ? 1 : 0);
  let result;
  try {
    const template = JSON.parse(readFileSync(templatePath ?? join(here, '../references/package-layout.json'), 'utf8'));
    const paths = execFileSync('git', ['-C', folder, 'ls-files', '--', '.'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean);
    result = plan(template, paths);
    if (apply) for (const m of result.moves) { mkdirSync(dirname(join(folder, m.to)), { recursive: true }); execFileSync('git', ['-C', folder, 'mv', m.from, m.to]); }
  } catch (e) {
    console.log(JSON.stringify({ verdict: 'UNKNOWN', error: String(e.message).split('\n')[0] }));
    process.exitCode = 2;
  }
  if (process.exitCode !== 2) { console.log(JSON.stringify(result)); process.exitCode = result.unplaced.length || result.conflicts.length ? 1 : 0; }
}
