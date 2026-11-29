// hosting/C217 draft Cases T1876 to T1878. They run from the repository root: node --test layout-pilot.red.mjs
// T1876 and T1877 are RED until the DO moves the package; T1878 is GREEN today and must stay GREEN.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PACKAGE = resolve(HERE, "..", "..");
const ROOT = resolve(PACKAGE, "..", "..");
const SKILL = join(ROOT, "packages/kaal-engineering/skills/kaal-engineering");
const MOVES = JSON.parse(readFileSync(join(HERE, "moves.json"), "utf8"));

const blob = (file) => execFileSync("git", ["hash-object", file], { encoding: "utf8" }).trim();
const edits = () => {
  const record = join(HERE, "edits.json");
  return new Set(existsSync(record) ? JSON.parse(readFileSync(record, "utf8")) : []);
};
const files = (dir, base = dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? files(path, base) : [path.slice(base.length + 1).split("\\").join("/")];
});

test("hosting/T1876 check-layout says PASS for the Hosting package", () => {
  const out = execFileSync(process.execPath, [join(SKILL, "scripts/check-layout.mjs"), join(SKILL, "references/package-layout.json"), PACKAGE], { encoding: "utf8" });
  assert.match(out, /^PASS/, out);
});

test("hosting/T1877 every recorded move has landed with its bytes", () => {
  const changed = edits();
  const problems = [];
  for (const move of MOVES.moves) {
    if (existsSync(join(PACKAGE, move.from))) problems.push(`not moved: ${move.from}`);
    const target = join(PACKAGE, move.to);
    if (!existsSync(target)) problems.push(`missing: ${move.to}`);
    else if (!changed.has(move.to) && blob(target) !== move.sha) problems.push(`bytes differ: ${move.to}`);
  }
  assert.deepEqual(problems, []);
});

test("hosting/T1878 dist built from the tree equals dist built from the base", () => {
  const base = mkdtempSync(join(tmpdir(), "c217-base-"));
  const here = mkdtempSync(join(tmpdir(), "c217-here-"));
  execFileSync("git", ["worktree", "add", "--detach", join(base, "tree"), MOVES.base], { cwd: ROOT, stdio: "ignore" });
  try {
    symlinkSync(join(ROOT, "node_modules"), join(base, "tree/node_modules"), "dir");
    const tree = join(base, "tree/packages/kaal-hosting");
    const build = (from, out) => {
      const script = ["04-test/engineering-check/build.mjs", "13-source/unit-tests/engineering-check/build.mjs"].map((s) => join(from, s)).find(existsSync);
      execFileSync(process.execPath, [script, "--out", out], { cwd: from, stdio: "ignore" });
    };
    build(tree, join(base, "out"));
    build(PACKAGE, join(here, "out"));
    const before = files(join(base, "out/dist"));
    const after = files(join(here, "out/dist"));
    assert.deepEqual(after, before);
    for (const name of before) assert.equal(blob(join(here, "out/dist", name)), blob(join(base, "out/dist", name)), name);
    const manifest = JSON.parse(readFileSync(join(PACKAGE, "package.json"), "utf8"));
    assert.deepEqual(manifest.files, ["dist"]);
  } finally {
    execFileSync("git", ["worktree", "remove", "--force", join(base, "tree")], { cwd: ROOT, stdio: "ignore" });
  }
});
