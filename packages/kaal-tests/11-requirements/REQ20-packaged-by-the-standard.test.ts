/*---
id: TC703
guid: dd4739f7-dcd0-429b-a347-b05ae8ca7fe2
verifies: [4c7ebad3-0f80-40b3-8c2e-5307febe6180]
---*/
// Pass criterion: package.json declares kaalBuild with the Skill (name kaal-tests, a source folder that exists and holds SKILL.md) and a consumer AGENTS.md source that exists and differs from the development AGENTS.md at the package root, and bin names the script inside the Skill. Judged on the declaration only; the delivered artifact is PACKAGES' to verify.
// Target Case: lives in the enduring solution. Written first and RED: the package declares no build today.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('REQ20: the build, the Skill and the consumer AGENTS.md are declared', () => {
  const build = manifest.kaalBuild;
  assert.ok(build, 'package.json declares kaalBuild');
  assert.equal(build.skill?.name, 'kaal-tests');
  assert.ok(existsSync(join(pkg, build.skill?.source ?? 'missing', 'SKILL.md')), 'the declared Skill source holds SKILL.md');
  const agents = build.agents?.source;
  assert.ok(agents && existsSync(join(pkg, agents)), 'the consumer AGENTS.md source is declared and exists');
  assert.notEqual(readFileSync(join(pkg, agents), 'utf8'), readFileSync(join(pkg, 'AGENTS.md'), 'utf8'), 'the consumer AGENTS.md is not the development file');
  assert.match(manifest.bin?.['kaal-tests'] ?? '', /^skills\/kaal-tests\/scripts\/kaal-tests\.js$/, 'bin names the built script inside the Skill');
});
