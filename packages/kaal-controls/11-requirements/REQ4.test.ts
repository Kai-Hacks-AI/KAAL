/*---
id: TC4
guid: 6e2265d6-2559-4c16-bead-20fc41e3972d
verifies: [491b379b-f6c0-4b53-871b-8de41c902259]
---*/
// Permanent requirement Case: the What through the public interface only. It stays when the architecture changes. Imports nothing outside node:*. RED today: kaal-controls does not exist.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';


const src = join(import.meta.dirname, '..', '13-source');

test('TC4: CONTROLS imports no other capability, no file or process module, and starts no command', () => {
  assert.ok(existsSync(src), 'the source exists');
  const files = (readdirSync(src, { recursive: true, encoding: 'utf8' }) as string[]).filter((f) => /\.(ts|js|mjs)$/.test(f) && !/\.test\./.test(f));
  assert.ok(files.length > 0, 'there is source to inspect');
  for (const f of files) {
    const text = readFileSync(join(src, f), 'utf8');
    assert.doesNotMatch(text.replace(/kaal-tests\/observer@1/g, ''), /kaal-(tests|guards|hosts|changes|plans|packages|releases|reviews|guides|boots)/, `${f} imports no other capability`);
    assert.doesNotMatch(text, /from ['"](node:)?(fs|path|os|child_process)['"]/, `${f} imports no file, path, OS or process module`);
    assert.doesNotMatch(text, /\bgit\b|\bgh\b/, `${f} starts no Git or GitHub command`);
  }
});
