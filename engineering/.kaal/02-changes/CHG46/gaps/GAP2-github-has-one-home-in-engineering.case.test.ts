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

test('GAP2: nothing is left under engineering/.kaal/wiring or engineering/.kaal/config/rulesets', () => {
  const left = ['engineering/.kaal/wiring', 'engineering/.kaal/config/rulesets'].flatMap((d) => (existsSync(at(d)) ? readdirSync(at(d), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()) : []));
  assert.equal(left.length, 0, 'files left: ' + left.map((e) => e.name).join(', '));
});

test('GAP2: engineering.conf names the standard folder at the new home', () => {
  const conf = text(at('engineering/.kaal/config/engineering.conf')).split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
  assert.ok(conf.includes('standard = engineering/13-source/github/workflows'), 'standard = engineering/13-source/github/workflows is an active entry');
});
