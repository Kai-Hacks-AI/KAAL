/*---
id: TC12
guid: 74abf073-73ac-49f3-94a1-9c95c4016bfb
verifies: [9d2d0b1f-f89a-47c0-94ab-71771da97247]
---*/
import assert from 'node:assert/strict';
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { skillFiles, skillTarget } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { setup } from '../../../11-requirements/fixtures/source.mjs';

test('TC12 verifies C7-G1: the receipt lists the Skill under skills/<name>/ with the script compiled beside it', context => {
  const { work, command } = setup(context);
  const result = command('pick', skillTarget(work, 'gap-skill'));
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const receipt = JSON.parse(result.stdout);
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  const paths = receipt.files.map(file => file.path);
  for (const path of skillFiles) assert.ok(paths.includes(path), `${path} is in the receipt`);
  assert.equal(readFileSync(join(receipt.dist, 'skills/demo/references/reference.md'), 'utf8'), '# Reference\n');
});
