/*---
id: TC28
guid: 1d815ab8-6433-4a7e-904f-7ccf0d2e7d23
verifies: [aebf7bf5-8042-45a9-b5fb-ac5cf78fd733]
---*/
// Change Case of CHG11: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../wiring/workflows/', import.meta.url);
const src = (f: string) => readFileSync(new URL(f, dir), 'utf8');

test('GAP4: at most one workflow per family, detail in job names', () => {
  const names = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).map((f) => [f, /^name:\s*(.+)$/m.exec(src(f))?.[1]?.trim()] as const);
  const seen = new Map<string, string>();
  for (const [f, n] of names) {
    assert.ok(n, `${f} has a name`);
    assert.ok(!seen.has(n!), `${f} repeats workflow ${n} of ${seen.get(n!)}`);
    seen.set(n!, f);
  }
  const t = src('kaal-tests.yml');
  assert.match(t, /name:\s*verify hotfix/);
  assert.match(t, /name:\s*verify hosts \(/);
  assert.ok(![...seen.values()].some((f) => /hotfix|hosts/.test(f) && f !== 'kaal-engineers.yml' && f !== 'kaal-controls.yml'), 'no separate hotfix or hosts workflow file');
});
