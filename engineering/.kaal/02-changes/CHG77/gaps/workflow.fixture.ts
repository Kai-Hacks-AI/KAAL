// Fixture of CHG77's Change Cases: it dies with the Change. The source workflow, or the copy KAAL_WORKFLOW_UNDER_TEST names, and the blocks cut from it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

export const source = new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url);
export const wf = readFileSync(process.env.KAAL_WORKFLOW_UNDER_TEST ?? source, 'utf8');
export const cleanEnv = (extra: Record<string, string> = {}) => { const e: Record<string, string | undefined> = { ...process.env, ...extra }; delete e.NODE_TEST_CONTEXT; return e as Record<string, string>; };
export const job = (name: string) => {
  const a = wf.indexOf(`\n  ${name}:\n`); assert.ok(a >= 0, `job ${name}`);
  const rest = wf.slice(a + 1); const next = rest.slice(1).search(/\n {2}[a-z-]+:\n/);
  return next < 0 ? rest : rest.slice(0, next + 1);
};
// The shell text between `# <name>-begin` and `# <name>-end`, dedented from the step's run block.
export const block = (name: string): string => {
  const a = wf.indexOf(`# ${name}-begin`), b = wf.indexOf(`# ${name}-end`);
  assert.ok(a >= 0 && b > a, `the block ${name} exists`);
  return wf.slice(a, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};
