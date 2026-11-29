// The install judge of the WIRE operation (release/F22, A47). It judges an install; it installs nothing.
// An install is right when every changed file is a declared target under a wirable delivery location (release/A67), and each target is
//  - a copy: its source is on main and the target text equals the source text, or
//  - a move: the preimage on main has the declared sha256 and the target has exactly that content, or
//  - a removal (release/C204): the target is gone (`removed: true`), its preimage on main has the declared sha256, and no source of it remains on main;
// and every declared target changed. Anything else, undeclared files included, is wrong.
// A removal may carry its companions (release/C206, declared in A67): the ratchet baseline of CTL20 shrinks by exactly that target and its history gains exactly one line.
// A WIRE that carries companions has exactly one removal; companions with no listed removal, or changed in any other way, are wrong.
import { readLocations, wirableTarget } from '../delivery/locations.mjs';

const parse = (text) => { try { return JSON.parse(text); } catch { return undefined; } };
const sameList = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

// Are the companions of a WIRE exactly the shrink of its one removal? `cs` are the changed companions by shape.
function companionsRight({ cs, pairs, known, baseText }) {
  const removals = pairs.filter((p) => p.kind === 'remove');
  const bp = known.companions.find((c) => c.shape === 'baseline-list')?.path, hp = known.companions.find((c) => c.shape === 'history-line')?.path;
  if (!bp || !hp) return false;
  const none = !cs[bp] && !cs[hp];
  if (!removals.length) return none;
  const baseline = baseText(bp);
  if (baseline === undefined) return none; // no baseline on main lists nothing
  const old = parse(baseline);
  if (!Array.isArray(old) || !old.every((e) => typeof e === 'string')) return false;
  const listed = removals.filter((p) => old.includes(p.target));
  if (old.some((e, i) => old.indexOf(e) !== i && removals.some((p) => p.target === e))) return false;
  if (!listed.length) return none;
  if (removals.length !== 1) return false;
  const [{ target }] = removals;
  const nb = cs[bp] && parse(cs[bp].text);
  if (!Array.isArray(nb) || !sameList(nb, old.filter((e) => e !== target))) return false;
  const oldH = baseText(hp), newH = cs[hp]?.text;
  if (typeof oldH !== 'string' || typeof newH !== 'string' || !newH.startsWith(oldH)) return false;
  const tail = newH.slice(oldH.length);
  if (!tail.endsWith('\n') || tail.slice(0, -1).includes('\n')) return false;
  const line = parse(tail.slice(0, -1));
  return Boolean(line) && Array.isArray(line.removed) && line.removed.length === 1 && line.removed[0] === target && line.from === old.length && line.to === nb.length;
}

export function judge({ changed, pairs, onMain, baseText, hash, read = readLocations }) {
  let known;
  try { known = read(); } catch { return false; }
  const companions = known.companions ?? [];
  const isComp = (path) => companions.some((c) => c.path === path);
  if (new Set(changed.map((c) => c.path)).size !== changed.length) return false;
  if (pairs.some((p) => isComp(p.target) || isComp(p.from))) return false;
  const cs = Object.fromEntries(changed.filter((c) => isComp(c.path)).map((c) => [c.path, c]));
  if (Object.values(cs).some((c) => c.removed === true || typeof c.text !== 'string')) return false;
  if (companions.length && !companionsRight({ cs, pairs, known: { companions }, baseText })) return false;
  const byTarget = new Map(pairs.map((p) => [p.target, p]));
  const allowed = changed.filter((c) => !isComp(c.path)).every((c) => {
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
