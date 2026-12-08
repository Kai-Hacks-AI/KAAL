/*---
id: TC58
guid: b3c18724-1d19-4f7b-b3ca-f37f86934d88
verifies: [f739a15e-eb2b-469f-a4df-533a93815111]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../../../', import.meta.url));
const source = join(packageRoot, '13-source', 'skills', 'kaal-packages', 'scripts', 'kaal-packages.ts');

function pick(tool, context) {
  const result = spawnSync(process.execPath, [tool, 'pick', packageRoot], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
  assert.equal(result.status, 0, result.stderr);
  const receipt = JSON.parse(result.stdout);
  context.after(() => rmSync(dirname(receipt.handoff), { recursive: true, force: true }));
  return receipt;
}

test('TC58 verifies CHG25/GAP2: the TypeScript source, run by Node, builds PACKAGES, and the built package builds it to the same content', context => {
  assert.equal(existsSync(source), true, 'the TypeScript source of the command exists');
  const first = pick(source, context);
  assert.equal(first.verdict, 'ready-to-pack');
  const built = join(first.dist, 'skills', 'kaal-packages', 'scripts', 'kaal-packages.js');
  assert.equal(existsSync(built), true, 'the build holds the command as JavaScript');
  const second = pick(built, context);
  assert.equal(second.verdict, 'ready-to-pack');
  assert.equal(second.identity.digest, first.identity.digest, 'the two builds have the same content');
});
