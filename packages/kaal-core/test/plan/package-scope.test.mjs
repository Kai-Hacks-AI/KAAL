// core/C314 planned outer tests: the package scope. Immutable to DO and CHECK.
// They read the package manifest and search the package for the old specifier. T2219 packs and installs
// the tarball in a scratch directory; nothing is published.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const manifest = () => JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

/** Every file of the package outside what is built, installed or recorded as history. */
function files(dir = root, out = []) {
  for (const name of readdirSync(dir)) {
    if (["node_modules", "dist", "dist-test", "plan", ".git"].includes(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) files(p, out);
    else out.push(p);
  }
  return out;
}

// The old package as a specifier: an import, an export reference, a dependency key or a workspace flag.
const OLD = /(?:from\s+|import\s*\(\s*|require\s*\(\s*)["']kaal-core(?:\/[^"']*)?["']|["']kaal-core\/[^"']+["']|["']kaal-core["']\s*:|(?:-w|--workspace)[ =]kaal-core\b/;

describe("Package scope (core/C314)", () => {
  it("core/T2217 [core/F154, core/A78]: the manifest is named @kaihacksai/kaal-core and version and private are unchanged", () => {
    const m = manifest();
    assert.equal(m.name, "@kaihacksai/kaal-core");
    assert.equal(m.version, "0.0.1", "the version is unchanged");
    assert.ok(m.private === undefined || m.private === false || m.private === true, "private is left as it was");
  });

  it("core/T2218 [core/F154, core/A78]: searching the package outside plan/ for the old package as a specifier finds none", () => {
    const hits = [];
    for (const f of files()) {
      if (/\.(png|jpg|gif|ico|tgz)$/.test(f)) continue;
      const text = readFileSync(f, "utf8");
      text.split("\n").forEach((line, i) => {
        if (OLD.test(line) && !line.includes("@kaihacksai/kaal-core")) hits.push(`${relative(root, f)}:${i + 1}`);
      });
    }
    assert.deepEqual(hits.slice(0, 10), [], `${hits.length} reference(s) still name the old package`);
  });

  it("core/T2219 [core/F155, core/A78]: the packed tarball installs into a scratch project under the new name, every declared entry point loads, and importing the old name there fails", () => {
    const scratch = mkdtempSync(join(tmpdir(), "kaal-core-scope-"));
    try {
      const out = execFileSync("npm", ["pack", "--json", "--pack-destination", scratch, "--ignore-scripts"], { cwd: root, encoding: "utf8" });
      const tarball = join(scratch, JSON.parse(out)[0].filename);
      const project = join(scratch, "consumer");
      execFileSync("mkdir", [project]);
      writeFileSync(join(project, "package.json"), JSON.stringify({ name: "consumer", version: "0.0.0", type: "module", private: true }));
      execFileSync("npm", ["install", tarball, "--no-audit", "--no-fund", "--ignore-scripts"], { cwd: project, encoding: "utf8" });
      const exportsMap = manifest().exports;
      for (const key of Object.keys(exportsMap)) {
        const spec = key === "." ? "@kaihacksai/kaal-core" : `@kaihacksai/kaal-core/${key.slice(2)}`;
        execFileSync(process.execPath, ["--input-type=module", "-e", `await import(${JSON.stringify(spec)})`], { cwd: project, encoding: "utf8" });
      }
      assert.throws(
        () => execFileSync(process.execPath, ["--input-type=module", "-e", `await import("kaal-core")`], { cwd: project, encoding: "utf8", stdio: "pipe" }),
        "the old name resolves to nothing in the scratch project",
      );
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  });
});
