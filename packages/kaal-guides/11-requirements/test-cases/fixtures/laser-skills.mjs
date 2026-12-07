// Builds throwaway Skill folders for the LASER verify Cases. Permanent evidence: it stays when a Change closes.
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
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

// A throwaway consumer whose declaration points `name` at a Skill folder: {dir, skill}. Moving the folder changes only the pointer.
export function consumer(name, extra = {}, body = '# Demo\n', where = 'skills/demo', copies = {}) {
  const root = mkdtempSync(join(tmpdir(), 'guides-consumer-'));
  const skill = join(root, where);
  mkdirSync(dirname(skill), { recursive: true });
  const made = laserSkill(extra, body);
  mkdirSync(skill, { recursive: true });
  for (const f of walkFiles(made)) {
    mkdirSync(dirname(join(skill, f)), { recursive: true });
    writeFileSync(join(skill, f), readFileSync(join(made, f)));
  }
  // `copies` ({label: folder}) places the same Skill in more places; the declaration then lists every location of `name`.
  for (const folder of Object.values(copies)) {
    for (const f of walkFiles(made)) {
      mkdirSync(dirname(join(root, folder, f)), { recursive: true });
      writeFileSync(join(root, folder, f), readFileSync(join(made, f)));
    }
  }
  mkdirSync(join(root, '.kaal'), { recursive: true });
  const declared = Object.keys(copies).length > 0 ? { source: where, ...copies } : where;
  writeFileSync(join(root, '.kaal', 'guides.json'), JSON.stringify({ skills: { [name]: declared } }));
  return { dir: root, skill };
}

function walkFiles(dir, base = '') {
  const out = [];
  for (const e of readdirSync(join(dir, base), { withFileTypes: true })) {
    const rel = join(base, e.name);
    if (e.isDirectory()) out.push(...walkFiles(dir, rel)); else out.push(rel);
  }
  return out;
}
