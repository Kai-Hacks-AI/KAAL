// Case engineering/T1961 tests: engineering/F262
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const file = join(repo, 'engineering/placement/drift/files.mjs');
const load = async () => {
  assert.ok(existsSync(file), 'engineering/placement/drift/files.mjs does not exist');
  return import(pathToFileURL(file).href);
};
export const id = 'engineering/T1961';
export const tests = ['engineering/F262'];
export const title = 'one item per source: pinned, drift, outdated with its age, and the census findings, with unreadable files UNKNOWN';
export async function run() {
  const { fileItems } = await load();
  // a fake repository: text by `ref:path`, the commit where a path last changed, and a source's versions on main since the pin
  const files = { 'pin:src/a.yml': 'A1', 'tip:src/a.yml': 'A1', 'tip:out/a.yml': 'A1',
    'pin:src/b.yml': 'B1', 'tip:src/b.yml': 'B1', 'tip:out/b.yml': 'B-EDITED',
    'pin:src/c.yml': 'C1', 'tip:src/c.yml': 'C2', 'tip:out/c.yml': 'C1',
    'tip:out/orphan.yml': 'O' };
  const io = { list: (dir) => (dir === 'src' ? ['a.yml', 'b.yml', 'c.yml', 'd.yml'] : ['a.yml', 'b.yml', 'c.yml', 'orphan.yml']),
    readAt: (ref, path) => files[`${ref}:${path}`] ?? null, lastChange: (path) => 'pin',
    history: (path) => (path === 'src/c.yml' ? [{ at: '2026-11-20T00:00:00Z', text: 'C2' }] : []) };
  const out = fileItems({ sources: 'src', installed: 'out', ...io, now: '2026-11-30T00:00:00Z', limit: { days: 7 } });
  const byId = new Map(out.items.map((i) => [i.id, i]));
  assert.equal(byId.get('out/a.yml').live.text, byId.get('out/a.yml').pinned.text, 'a: equal everywhere');
  assert.notEqual(byId.get('out/b.yml').live.text, byId.get('out/b.yml').pinned.text, 'b: the installed file was edited after its install');
  assert.notEqual(byId.get('out/c.yml').main.text, byId.get('out/c.yml').pinned.text, 'c: the source moved on, not yet installed');
  assert.equal(typeof byId.get('out/c.yml').since, 'string', 'c: carries when its source last changed');
  assert.deepEqual(out.ages['out/c.yml'], { since: '2026-11-20T00:00:00Z', days: 10, overdue: true }, 'c: not yet installed for 10 days against a limit of 7 is overdue, computed here and not by the judge');
  assert.equal(out.ages['out/a.yml'], undefined, 'a: nothing waits, so no age');
  assert.ok(out.declared.includes('out/d.yml') && !out.scans.some((s) => s.includes('out/d.yml')), 'd: declared, not installed, is a census finding');
  assert.ok(out.scans.includes('out/orphan.yml'), 'an installed file with no source is a census finding');
  const bad = fileItems({ sources: 'src', installed: 'out', ...io, readAt: () => undefined });
  assert.equal(bad.unknown !== undefined, true, 'an unreadable file is UNKNOWN, never clean');
}
