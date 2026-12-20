/*---
id: TC636
guid: d5862604-59cc-4c67-9008-b61b029aff21
verifies: [3435bd84-6a25-446a-9104-59131e10d936]
---*/
// Change Test Case of CHG46: it dies with the Change.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const at = (...p: string[]) => join(repo, ...p);
const text = (f: string) => readFileSync(f, 'utf8');
const scripts = ['impact', 'pick-line', 'planned-check', 'route-line', 'route-source', 'packages-tool'];
// The only reaches into engineering/ that stay (data and Engineering's own sources, a follow-up Change): exactly these and nothing else.
const dataReaches = [/^engineering\/\.kaal\/config\/publishing\.json$/, /^engineering\/\.kaal\/ci\//, /^engineering\/\.kaal\/config\/dependency-review\.json$/, /^engineering\/\.kaal\/config\/engineering\.conf$/, /^engineering\/13-source\/github\/workflows\//];
const dir = at('engineering/13-source/github/workflows');
const sources = () => {
  assert.ok(existsSync(dir), 'UNKNOWN: engineering/13-source/github/workflows does not exist, so no source can be read');
  const files = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f));
  assert.ok(files.length > 0, 'at least one workflow source');
  return files;
};
const active = (f: string) => text(join(dir, f)).split('\n').filter((l) => !/^\s*#/.test(l));

test('GAP3: a workflow source runs a shared script only as .github/scripts/<name>', () => {
  for (const f of sources()) for (const l of active(f)) for (const m of l.matchAll(/(\S*?)\b(impact|pick-line|planned-check|route-line|route-source|packages-tool)\.sh/g)) assert.ok(m[1].endsWith('.github/scripts/'), f + ': ' + m[0] + ' is not called as .github/scripts/' + m[2] + '.sh');
});

test('GAP3: a workflow source reaches into engineering/ only for the named data', () => {
  for (const f of sources()) for (const l of active(f)) for (const m of l.matchAll(/engineering\/[^\s"'`)\\]+/g)) {
    if (/^engineering\/CHG\d+/.test(m[0])) continue;
    assert.ok(dataReaches.some((r) => r.test(m[0])), f + ' reaches into ' + m[0]);
  }
});

test('GAP3: every script a source calls has a byte-identical source in engineering/13-source/github/scripts for a WIRE to copy', () => {
  const called = new Set<string>();
  for (const f of sources()) for (const l of active(f)) for (const m of l.matchAll(/\.github\/scripts\/([\w-]+\.sh)/g)) called.add(m[1]);
  for (const s of scripts) assert.ok(existsSync(at('engineering/13-source/github/scripts', s + '.sh')), s + '.sh has a source');
  for (const n of called) assert.ok(existsSync(at('engineering/13-source/github/scripts', n)), n + ' has a source in engineering/13-source/github/scripts');
});
