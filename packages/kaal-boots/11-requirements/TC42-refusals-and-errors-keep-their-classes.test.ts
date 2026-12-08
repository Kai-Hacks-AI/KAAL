/*---
id: TC42
guid: c564eca5-4bbc-4e65-a3e2-846a37aa5777
verifies: [fdfc7e2e-87f3-4540-8df2-79d492b58861]
---*/
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { sharesConsumer } from './fixtures/shares.ts';

test('TC42 verifies REQ15: a symbolic link in the path is FAIL, a bad path is ERROR USAGE, an unsupported Skill entry is ERROR and writes nothing', context => {
  const consumer = sharesConsumer(context, { skill: true });
  const install = (name: string, skill: string, skillsDir: string, instructions = 'AGENTS.md') =>
    consumer.kaal('install', name, skill, '--skills-dir', skillsDir, '--instructions', instructions);
  const link = (target: string, path: string) => {
    try { symlinkSync(target, path, 'dir'); return true; } catch (error) {
      if (process.platform === 'win32' && (error as { code?: string }).code === 'EPERM') return false;
      throw error;
    }
  };

  // A symbolic link in the deployment path is a finding.
  mkdirSync(join(consumer.consumer, 'real'));
  if (link(join(consumer.consumer, 'real'), join(consumer.consumer, 'linked'))) {
    const refused = install('@boots-fixture/workspace-greeting', 'workspace-greeting', 'linked');
    assert.equal(refused.status, 1);
    const { parsed } = consumer.result(refused.stdout);
    assert.equal(parsed.outcome, 'FAIL');
    assert.equal(parsed.diagnostics[0].code, 'REFUSED');
    assert.equal(existsSync(join(consumer.consumer, 'real', 'workspace-greeting')), false);
    assert.equal(existsSync(join(consumer.consumer, 'AGENTS.md')), false);
  }

  // A path that is not workspace-relative is misuse.
  for (const bad of ['../outside', 'a/./b', 'node_modules/x', '.git/x']) {
    const misuse = install('@boots-fixture/workspace-greeting', 'workspace-greeting', bad);
    assert.equal(misuse.status, 3, bad);
    const { parsed } = consumer.result(misuse.stdout);
    assert.equal(parsed.execution, 'ERROR');
    assert.equal(parsed.diagnostics[0].code, 'USAGE');
  }

  // A Skill with an entry that is neither a file nor a directory is not deployed.
  const odd = join(consumer.consumer, 'node_modules', 'odd-package', 'skills', 'odd');
  mkdirSync(odd, { recursive: true });
  writeFileSync(join(odd, 'SKILL.md'), '---\nname: odd\ndescription: A Skill with a link inside.\n---\n# Odd\n');
  if (link(join(odd, 'SKILL.md'), join(odd, 'alias'))) {
    const failed = install('odd-package', 'odd', 'skills');
    assert.equal(failed.status, 3);
    assert.equal(consumer.result(failed.stdout).parsed.execution, 'ERROR');
    assert.equal(existsSync(join(consumer.consumer, 'skills', 'odd')), false);
  }
});
