// Builds throwaway Skill folders for the LASER verify Cases. Permanent evidence: it stays when a Change closes.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const FRONT = '---\nname: demo\ndescription: A demo skill for verification.\n---\n';
const EVALS = JSON.stringify({ skill_name: 'demo', evals: [{ id: 1, prompt: 'Do the thing.', expected_output: 'It is done.', files: ['evals/files/in.txt'] }] });

// A Skill folder named `demo`: SKILL.md (body is `body`) plus `extra` files ({relative path: content}).
export function laserSkill(extra = {}, body = '# Demo\n') {
  const dir = join(mkdtempSync(join(tmpdir(), 'guides-laser-')), 'demo');
  mkdirSync(dir);
  const files = { 'SKILL.md': FRONT + body, ...extra };
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }
  return dir;
}

export const validEvals = { 'evals/evals.json': EVALS, 'evals/files/in.txt': 'input\n' };
export { EVALS };
