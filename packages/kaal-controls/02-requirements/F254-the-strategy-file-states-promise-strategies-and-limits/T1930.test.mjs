// Case controls/T1930 tests: controls/F254
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'STRATEGY.md');
export const id = 'controls/T1930';
export const tests = ['controls/F254'];
export const title = 'STRATEGY.md exists at the package root with owner controls and the five sections Promise, Types, Strategies, Lifecycle and Never in order, a promise of one sentence, and nothing that copies an intent, a requirement or a change, or states a date or a plan';
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
export async function run() {
  assert.ok(existsSync(FILE), 'STRATEGY.md is absent at the package root');
  const text = readFileSync(FILE, 'utf8');
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(text);
  assert.ok(fm, 'STRATEGY.md has no frontmatter');
  assert.deepEqual(fm[1].split('\n').map((l) => l.trim()).filter(Boolean), ['owner: controls'], 'the frontmatter is not exactly owner: controls');
  const body = text.slice(fm[0].length);
  const heads = [...body.matchAll(/^#{1,6} .*$/gm)].map((m) => m[0]);
  assert.deepEqual(heads.slice(1), ['## Promise', '## Types', '## Strategies', '## Lifecycle', '## Never'], 'the sections are not Promise, Types, Strategies, Lifecycle and Never in order');
  assert.match(heads[0], /^# /, 'the title is not first');
  const section = (name) => body.split(new RegExp(`^## ${name}$`, 'm'))[1].split(/^## /m)[0].trim();
  const promise = section('Promise');
  assert.ok(promise.length > 0 && promise.length <= 200, `the promise is ${promise.length} characters, not one to 200`);
  assert.equal((promise.match(/[.!?](\s|$)/g) ?? []).length, 1, 'the promise is not one sentence');
  assert.match(promise, /decides what is true and what it means/i, 'the promise is not the promise of Controls');
  // it states what is the case: no date, no plan
  assert.doesNotMatch(body, /\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b/i, 'STRATEGY.md names a date');
  assert.doesNotMatch(body, /\bTODO\b|\b(will|planned|roadmap|upcoming|next)\b/i, 'STRATEGY.md states a plan');
  // it duplicates no record
  const own = body.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  const records = ['01-intent', '02-requirements', '00-changes'].flatMap((d) => (existsSync(join(pkg, d)) ? walk(join(pkg, d)) : [])).filter((f) => f.endsWith('.md'));
  const known = new Set(records.flatMap((f) => readFileSync(f, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l.length > 20)));
  const copied = own.filter((l) => known.has(l) || [...known].some((k) => k.length > 60 && l.includes(k)));
  assert.deepEqual(copied, [], 'STRATEGY.md copies lines of an intent, a requirement or a change');
}
