/*---
id: TC606
guid: af1b7706-bfaf-47fe-96d4-2bc5badacc91
verifies: [234505af-e0a2-40d9-96b8-4d310526728e]
---*/
// Change Case of CHG29 (GAP2): it dies with the Change. It runs packages-tool.sh on a synthetic TypeScript layout whose Pick output holds a built command.
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const script = new URL('../../../../13-source/github/scripts/packages-tool.sh', import.meta.url).pathname;
const tool = 'packages/kaal-packages/13-source/skills/kaal-packages/scripts/kaal-packages.ts';
const built = 'pick-out/dist/skills/kaal-packages/scripts/kaal-packages.js';
const fake = (who: string) => '#!/usr/bin/env node\nconst a = process.argv.slice(2);\nconsole.log(JSON.stringify({ who: "' + who + '", args: a, ...(a[0] === "pick" ? { dist: process.env.FAKE_DIST } : {}) }));\n';

const layout = () => {
  const root = mkdtempSync(join(tmpdir(), 'chg29-gap2-'));
  const put = (f: string, text: string) => { mkdirSync(join(root, f.split('/').slice(0, -1).join('/')), { recursive: true }); writeFileSync(join(root, f), text); };
  put('packages/kaal-packages/package.json', JSON.stringify({ name: '@x/kaal-packages', version: '0.0.0' }));
  put(tool, fake('source'));
  put('pick-out/dist/package.json', JSON.stringify({ name: '@x/kaal-packages', version: '0.0.0' }));
  put(built, fake('built'));
  chmodSync(join(root, tool), 0o755); chmodSync(join(root, built), 0o755);
  return root;
};
const run = (root: string, ...args: string[]) => spawnSync('bash', [script, ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, KAAL_REPO_ROOT: root, RUNNER_TEMP: root, FAKE_DIST: join(root, 'pick-out/dist') } });

test('GAP2: in the TypeScript layout pack runs the built command of the Pick output, with the tool tarball of that dist', () => {
  const root = layout();
  const r = run(root, 'pack', 'handoff.json');
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.who, 'built', 'Pack runs the built command, not the source');
  assert.equal(out.args[0], 'pack'); assert.equal(out.args[1], 'handoff.json');
  const i = out.args.indexOf('--tool-tarball');
  assert.ok(i > 0 && /\.tgz$/.test(out.args[i + 1]), 'Pack receives the tool tarball of the run');
});

test('GAP2: pick, ship and confirm still run from the source', () => {
  const root = layout();
  for (const verb of ['pick', 'ship', 'confirm']) {
    const r = run(root, verb, 'x');
    assert.equal(r.status, 0, r.stderr);
    assert.equal(JSON.parse(r.stdout).who, 'source', verb + ' runs the source');
  }
});

test('GAP2: a Pick output without a built command is UNKNOWN (exit 2), never a silent fallback to the source', () => {
  const root = layout();
  spawnSync('rm', ['-f', join(root, built)]);
  const r = run(root, 'pack', 'handoff.json');
  assert.equal(r.status, 2, 'UNKNOWN: ' + r.stderr);
});
