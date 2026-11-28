// The install judge of the WIRE operation (release/F22, A47). It judges an install; it installs nothing.
// An install is right when every changed file is a declared target under a wirable delivery location (release/A67), and each target is
//  - a copy: its source is on main and the target text equals the source text, or
//  - a move: the preimage on main has the declared sha256 and the target has exactly that content, or
//  - a removal (release/C204): the target is gone (`removed: true`), its preimage on main has the declared sha256, and no source of it remains on main;
// and every declared target changed. Anything else, undeclared files included, is wrong.
import { readLocations, wirableTarget } from '../delivery/locations.mjs';

export function judge({ changed, pairs, onMain, baseText, hash, read = readLocations }) {
  let known;
  try { known = read(); } catch { return false; }
  const byTarget = new Map(pairs.map((p) => [p.target, p]));
  const allowed = changed.every((c) => {
    const p = byTarget.get(c.path);
    if (!p || !wirableTarget(c.path, known)) return false;
    if (p.kind === 'copy') return onMain(p.source) && c.text === p.text;
    if (p.kind === 'move') {
      const base = baseText(p.from);
      return base !== undefined && hash(base) === p.sha256 && hash(c.text) === p.sha256;
    }
    if (p.kind === 'remove') {
      const base = baseText(p.target);
      return c.removed === true && c.text === undefined && !onMain(p.source) && base !== undefined && hash(base) === p.sha256;
    }
    return false;
  });
  return allowed && pairs.every((p) => changed.some((c) => c.path === p.target));
}
