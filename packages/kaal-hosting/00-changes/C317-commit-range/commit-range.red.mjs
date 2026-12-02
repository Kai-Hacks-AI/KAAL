// hosting/C317 draft Cases T2191 to T2193. RED on main: `readCommitRange` does not exist.
// Delivered by the DO into 04-test/package-check/commit-range.test.mjs (with the same scratch-repository helper as revision.test.mjs);
// T2194 (reads the source) into 04-test/engineering-check/plan/commit-range.test.mjs.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { it } from "node:test";
import * as hosting from "@kaihacksai/kaal-hosting";

function repo() {
  const home = mkdtempSync(join(tmpdir(), "hosting-range-"));
  const dir = join(home, "repo");
  mkdirSync(dir);
  const env = hosting.isolatedEnvironment(home);
  const git = (...args) => {
    const r = hosting.executeSync("git", ["-c", "user.name=case", "-c", "user.email=case@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", ...args], { cwd: dir, env });
    if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr}`);
    return r.stdout.trim();
  };
  git("init", "-q", "-b", "main");
  return {
    dir, git,
    write(path, text) { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); },
    commit(message) { git("add", "-A"); git("commit", "-q", "-m", message); return git("rev-parse", "HEAD"); },
    cleanup: () => rmSync(home, { recursive: true, force: true }),
  };
}

it("hosting/T2191 [hosting/F135]: a linear range returns its commits oldest first with parents and A, M, D and R against the first parent, sorted; a root commit adds everything; an empty range is empty", async () => {
  const r = repo();
  try {
    r.write("a.txt", "one\n"); r.write("keep.txt", "keep\n"); r.write("gone.txt", "gone\n");
    const root = r.commit("root");
    r.write("a.txt", "one\ntwo\n"); r.write("new/b.txt", "b\n"); r.git("rm", "-q", "gone.txt");
    const second = r.commit("second");
    r.git("mv", "keep.txt", "kept.txt");
    const third = r.commit("third");
    r.write("target.txt", "a.txt\n");
    const blob = r.git("hash-object", "-w", "target.txt");
    r.git("update-index", "--add", "--cacheinfo", `120000,${blob},a.txt`);
    r.git("rm", "-q", "--cached", "target.txt");
    r.git("commit", "-q", "-m", "fourth: a.txt becomes a symbolic link");
    const fourth = r.git("rev-parse", "HEAD");
    const all = await hosting.readCommitRange(r.dir, "4b825dc642cb6eb9a060e54bf8d69288fbee4904", "main");
    assert.deepEqual(all.map((c) => c.commit), [root, second, third, fourth]);
    assert.deepEqual(all[0].parents, []);
    assert.deepEqual(all[0].changes.map((c) => [c.status, c.path]), [["A", "a.txt"], ["A", "gone.txt"], ["A", "keep.txt"]]);
    assert.deepEqual(all[1].parents, [root]);
    assert.deepEqual(all[1].changes.map((c) => [c.status, c.path]), [["D", "gone.txt"], ["M", "a.txt"], ["A", "new/b.txt"]].sort((x, y) => (x[1] < y[1] ? -1 : 1)));
    assert.deepEqual(all[2].changes, [{ status: "R", path: "kept.txt", from: "keep.txt" }]);
    assert.deepEqual(all[3].changes, [{ status: "T", path: "a.txt" }], "a type change is kept as a fact, never M");
    assert.deepEqual(await hosting.readCommitRange(r.dir, fourth, fourth), []);
    assert.ok(Object.isFrozen(all[0]));
  } finally { r.cleanup(); }
});

it("hosting/T2192 [hosting/F135]: a merge commit lists both parents and its changes against the first parent only, and the order is topological and stable", async () => {
  const r = repo();
  try {
    r.write("a.txt", "a\n");
    const base = r.commit("base");
    r.git("checkout", "-q", "-b", "side");
    r.write("side.txt", "s\n");
    const side = r.commit("side");
    r.git("checkout", "-q", "main");
    r.write("main.txt", "m\n");
    const onMain = r.commit("main work");
    r.git("merge", "-q", "--no-ff", "-m", "merge", "side");
    const merge = r.git("rev-parse", "HEAD");
    const first = await hosting.readCommitRange(r.dir, base, "main");
    const again = await hosting.readCommitRange(r.dir, base, "main");
    assert.deepEqual(first, again);
    const m = first.find((c) => c.commit === merge);
    assert.deepEqual(m.parents, [onMain, side]);
    assert.deepEqual(m.changes, [{ status: "A", path: "side.txt" }]);
    assert.ok(first.findIndex((c) => c.commit === merge) === first.length - 1, "a child follows its parents");
  } finally { r.cleanup(); }
});

it("hosting/T2193 [hosting/F136]: a range that cannot be read in full is refused by name, never shortened", async () => {
  const r = repo();
  try {
    r.write("a.txt", "a\n");
    const one = r.commit("one");
    r.write("a.txt", "b\n");
    const two = r.commit("two");
    await assert.rejects(hosting.readCommitRange(r.dir, "no-such-ref", two), (e) => e.code === "REVISION_NOT_FOUND");
    await assert.rejects(hosting.readCommitRange(r.dir, "--output=x", two), (e) => e.code === "REVISION_NOT_FOUND");
    await assert.rejects(hosting.readCommitRange(r.dir, one, two, { limit: 0 }), (e) => e.code === "REVISION_RANGE_TOO_LARGE");
    await assert.rejects(hosting.readCommitRange(join(r.dir, "nowhere"), one, two), (e) => e.code === "REVISION_UNREADABLE");
  } finally { r.cleanup(); }
});
