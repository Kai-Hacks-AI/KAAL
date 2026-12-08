/*---
id: TC48
guid: 4e13bd2a-f72c-4e01-9bf3-619317a845a7
verifies: [2c210896-fe79-4478-be5f-e46ae7b12f4e]
---*/
// Change Case of CHG13: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkGitHubApp } from '@kaihacksai/kaal-hosts';
test('TC48 verifies GAP3: a call without declarations is refused with DECLARATIONS_REQUIRED', () => {
  let code: string | undefined;
  try { checkGitHubApp({ app: 'example' } as never); } catch (e) { code = (e as { code?: string }).code; }
  assert.equal(code, 'DECLARATIONS_REQUIRED');
});
