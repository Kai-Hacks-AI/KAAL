// The declaration walk: every guard.json from a target up to the repository root, nearest first. A declaration
// applies to its own folder and everything below it; they stack, and a nested one never replaces its parents.
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";

const NAME = "guard.json";

/** The folder to start from: the target's folder (itself, when it is one), or the root when the target is no path inside it. */
function start(root, target) {
  const at = resolve(root, target ?? ".");
  const inside = relative(root, at);
  if (inside.startsWith("..") || isAbsolute(inside) || !existsSync(at)) return !inside.startsWith("..") && !isAbsolute(inside) && existsSync(dirname(at)) ? dirname(at) : root;
  return statSync(at).isDirectory() ? at : dirname(at);
}

/** { declarations: [{ dir, guards }], declaration } for a target; `declaration` is the nearest one, or null. */
export function walk(root, target) {
  const top = resolve(root);
  const declarations = [];
  for (let dir = start(top, target); ; dir = dirname(dir)) {
    const file = join(dir, NAME);
    if (existsSync(file)) {
      const parsed = JSON.parse(readFileSync(file, "utf8"));
      declarations.push({ ...parsed, dir, guards: Array.isArray(parsed.guards) ? parsed.guards : [] });
    }
    if (dir === top || dirname(dir) === dir) break;
  }
  return { declarations, declaration: declarations[0] ?? null };
}
