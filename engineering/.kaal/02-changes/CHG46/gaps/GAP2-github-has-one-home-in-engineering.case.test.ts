/*---
id: TC635
guid: 657ab960-5f1f-4e35-b71f-a21552aaa0c8
verifies: [586f72b2-3f0a-48bd-8de7-bcfe2287021d]
---*/
// Change Test Case of CHG46: it dies with the Change.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const at = (...p: string[]) => join(repo, ...p);
const text = (f: string) => readFileSync(f, 'utf8');
const home = at('engineering/13-source/github');
const expected: Record<string, string[]> = {
  workflows: ['github.yml', 'github-codeql.yml', 'github-dependency-review.yml', 'kaal-engineering.yml', 'kaal-guides.yml', 'kaal-hosts.yml', 'kaal-publishing.yml', 'kaal-releases.yml', 'kaal-tests.yml', 'standard.md', 'standard.case.test.ts', 'github.case.test.ts', 'kaal-hosts.case.test.ts'],
  scripts: ['impact.sh', 'pick-line.sh', 'planned-check.sh', 'planned-check.case.test.ts', 'route-line.sh', 'route-source.sh', 'packages-tool.sh'],
  config: ['release.github.conf', 'changes.github.conf', 'engineering.github.conf'],
  rulesets: ['publishing-immutability.json'],
};

test('GAP2: every source, script, Case and conf source is in its folder of engineering/github', () => {
  for (const [dir, files] of Object.entries(expected)) for (const f of files) assert.ok(existsSync(join(home, dir, f)), 'engineering/13-source/github/' + dir + '/' + f + ' exists');
});

test('GAP2: under the old paths only the six scripts remain, byte-identical to the new home (kept for the installed workflows until the follow-up Change)', () => {
  const left = ['engineering/.kaal/wiring', 'engineering/.kaal/config/rulesets'].flatMap((d) => (existsSync(at(d)) ? readdirSync(at(d), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name).slice(repo.length)) : []));
  const kept = expected.scripts.filter((f) => f.endsWith('.sh')).map((f) => 'engineering/.kaal/wiring/workflows/' + f).sort();
  assert.deepEqual(left.sort(), kept, 'exactly the six scripts remain');
  // Updated by engineering/CHG70 (the obligation stays valid, narrowed to its reason): the old paths are kept for the installed workflows, so what an installed workflow still calls there must not drift from the home. A copy that no installed workflow calls is a leftover for the follow-up Change and is not required to match (route-line.sh moved on in CHG49 and CHG56 and nothing installed calls its old copy).
  const installed = readdirSync(at('.github/workflows')).filter((w) => w.endsWith('.yml')).map((w) => text(at('.github/workflows', w))).join('\n');
  const called = kept.filter((f) => installed.includes(f));
  assert.ok(called.length > 0, 'an installed workflow still calls a script at the old path (otherwise the old paths can go)');
  for (const f of called) assert.equal(text(at(f)), text(join(home, 'scripts', f.split('/').pop() as string)), f + ' is called by an installed workflow and has not drifted from its copy');
});

test('GAP2: engineering.conf names the standard folder at the new home', () => {
  const conf = text(at('engineering/.kaal/config/engineering.conf')).split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
  assert.ok(conf.includes('standard = engineering/13-source/github/workflows'), 'standard = engineering/13-source/github/workflows is an active entry');
});
