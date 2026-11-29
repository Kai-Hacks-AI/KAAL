// The step of a ratchet, judged by the controls library (controls/C184). Pure: it reads no file, runs no command and knows no repository, Git ref or tool.
// The caller reads the baseline and history text of the base and of the head (the base's as Git data, never from the change under review) and the changed paths;
// the verdict is the library's `judgeRatchetStep`, never one of its own. The only thing computed here is which Changes a step carries.
import { judgeRatchetStep } from '../../../kaal-controls/skills/kaal-controls/scripts/judge-ratchet.mjs';

// The Changes of a step, from the changed paths only (never a title or a body): each path under the control's own `00-changes` root names one
// Change, `<capability>/C<n>`, once. `exists` is the caller's answer for an id; anything but `true`, or no function, is not existing.
export function carriedChanges({ paths, root, capability, exists } = {}) {
  const seen = new Set();
  for (const p of Array.isArray(paths) ? paths : []) {
    const m = typeof p === 'string' && p.startsWith(`${root}/`) && /^C(\d+)-[^/]+\//.exec(p.slice(root.length + 1));
    if (m) seen.add(`${capability}/C${m[1]}`);
  }
  return [...seen].map((id) => ({ id, exists: typeof exists === 'function' && exists(id) === true }));
}

// { verdict, step, reason? } as the library gives it. A step that carries no Change, or a side that cannot be read, is UNKNOWN, never a pass.
export const ratchetStep = ({ base, head, paths, root, capability, exists, window } = {}) =>
  judgeRatchetStep({ base, head, carried: carriedChanges({ paths, root, capability, exists }), window });
