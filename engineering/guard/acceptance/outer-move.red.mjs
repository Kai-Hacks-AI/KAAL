// Guard RED Cases (guard/T1938, guard/T1939 and guard/T1940): the outer acceptance suite runs in Engineering's lane, and the package
// declares no KAAL package. RED until the DO. Static: the Cases read the sources.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const PACKAGE = fileURLToPath(new URL("../../../packages/kaal-guard/", import.meta.url));
const MOVED = fileURLToPath(new URL("./package/", import.meta.url));
const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const counts = JSON.parse(readFileSync(join(MOVED, "moved-counts.json"), "utf8"));
const identifiers = JSON.parse(readFileSync(join(MOVED, "moved-identifiers.json"), "utf8"));
const ids = JSON.parse(readFileSync(join(MOVED, "moved-ids.json"), "utf8"));
const tests = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => /\.test\.mjs$/.test(f)).map((f) => readFileSync(join(dir, f), "utf8")) : []);
const carried = (texts) => new Set(texts.flatMap((t) => [...t.matchAll(/guard\/T\d+[a-z]*/g)].map((m) => m[0])));
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.name === "node_modules" ? [] : e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

describe("guard/T1938: no moved Case runs in no lane", () => {
  it("RED until the DO: every identifier is carried under engineering/guard/acceptance/package/ and by none under the package", () => {
    const engineering = carried(tests(MOVED));
    const shipped = carried(tests(join(PACKAGE, "test/acceptance")));
    assert.deepEqual(ids.filter((id) => !engineering.has(id)), [], "an identifier is carried by no Engineering test");
    assert.deepEqual(ids.filter((id) => shipped.has(id)), [], "an identifier is still carried by the package's acceptance suite");
  });
  it("RED until the DO: the root test:engineering script runs every moved test file, by its path or by the folder", () => {
    const script = JSON.parse(readFileSync(fileURLToPath(new URL("../../../package.json", import.meta.url)), "utf8")).scripts["test:engineering"];
    const files = existsSync(MOVED) ? readdirSync(MOVED).filter((f) => /\.test\.mjs$/.test(f)) : [];
    assert.ok(files.length > 0, "no moved test file");
    const folder = script.includes("engineering/guard/acceptance/package/") || script.includes("engineering/guard/acceptance/package ");
    assert.deepEqual(files.filter((f) => !folder && !script.includes(`engineering/guard/acceptance/package/${f}`)), [], "a moved test file is named by no script");
  });
  it("RED until the DO: running the folder passes exactly the 72 Cases of moved-counts.json, none skipped, todo, cancelled or failed", () => {
    const run = spawnSync(process.execPath, ["--test", "--test-reporter=tap", ...Object.keys(counts).map((f) => join(MOVED, f))], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
    const tap = run.stdout ?? "";
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    assert.equal(run.status, 0, "the moved suite failed");
    assert.match(tap, new RegExp(`# pass ${total}\\b`));
    for (const word of ["fail", "skipped", "todo", "cancelled"]) assert.match(tap, new RegExp(`# ${word} 0\\b`), `the run has ${word} Cases`);
    assert.doesNotMatch(tap, /blocked before behavioural assertion/);
  });
});

describe("guard/T1939: the package is standalone", () => {
  it("RED until the DO: no KAAL package is declared, test/acceptance is not shipped, and nothing imports Hosting", () => {
    const manifest = JSON.parse(readFileSync(join(PACKAGE, "package.json"), "utf8"));
    const declared = [...Object.keys(manifest.dependencies ?? {}), ...Object.keys(manifest.devDependencies ?? {})].filter((n) => n.startsWith("@kaihacksai/kaal-"));
    assert.deepEqual(declared, []);
    assert.ok(!manifest.files.includes("test/acceptance"));
    const importers = walk(PACKAGE).filter((f) => /\.(mjs|js)$/.test(f) && readFileSync(f, "utf8").includes("@kaihacksai/kaal-hosting"));
    assert.deepEqual(importers, []);
  });
  it("RED until the DO: the shipped manifest lists only the Code loop and allocates each moved identifier to the publisher", () => {
    const verify = JSON.parse(readFileSync(join(PACKAGE, "test/verify.json"), "utf8"));
    assert.deepEqual(Object.keys(verify.loops), ["Code"]);
    const engineering = carried(tests(MOVED));
    const allocated = Object.keys(verify.allocated).filter((id) => /^guard\/T\d/.test(id));
    assert.deepEqual(allocated.filter((id) => !engineering.has(id)), [], "an allocated identifier is carried by no Engineering test");
    assert.deepEqual(ids.filter((id) => !engineering.has(id)), []);
    // each product identifier the Code loop does not cover has its own allocation, naming the file that carries its Cases
    const need = Object.entries(identifiers).filter(([, x]) => !x.codeCovered);
    const files = readdirSync(MOVED).filter((f) => /\.test\.mjs$/.test(f));
    const carrier = (caseId) => files.find((f) => new RegExp(`\\b${caseId}\\b`).test(readFileSync(join(MOVED, f), "utf8")));
    for (const [id, x] of need) {
      const text = verify.allocated[id];
      assert.equal(typeof text, "string", `${id} has no allocation of its own`);
      assert.match(text, /the publisher's Engineering Test Plan/, `${id}'s allocation does not name the Engineering Test Plan`);
      assert.doesNotMatch(text, /engineering\//, `${id}'s allocation names a path of the publisher's repository (guard/A8)`);
      for (const caseId of x.cases) assert.ok(text.includes(carrier(caseId)), `${id}'s allocation does not name ${carrier(caseId)}, which carries ${caseId}`);
      assert.ok(!verify.coverage[id], `${id} is still counted as covered`);
    }
  });
});

describe("guard/T1940: consumer verification says what it did not verify", () => {
  it("RED until the DO: the installed package verifies, reports the outer suite as not verified, allocated to the publisher, and counts none of it", () => {
    const dir = mkdtempSync(join(tmpdir(), "guard-consumer-"));
    try {
      const pack = spawnSync("npm", ["pack", "--silent", "--pack-destination", dir, "-w", "packages/kaal-guard"], { cwd: ROOT, encoding: "utf8", shell: process.platform === "win32" });
      assert.equal(pack.status, 0, pack.stderr);
      const tarball = join(dir, pack.stdout.trim().split("\n").pop());
      writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "consumer", private: true }));
      const install = spawnSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", tarball], { cwd: dir, encoding: "utf8", shell: process.platform === "win32" });
      assert.equal(install.status, 0, install.stderr);
      const run = spawnSync("npm", ["explore", "@kaihacksai/kaal-guard", "--", "npm", "test"], { cwd: dir, encoding: "utf8", shell: process.platform === "win32" });
      const out = `${run.stdout}${run.stderr}`;
      assert.match(out, /not verified by this run, allocated to the publisher/i);
      assert.match(out, /the publisher's Engineering Test Plan/, "the report does not name the publisher's Engineering Test Plan");
      assert.doesNotMatch(out, /engineering\/guard/, "the report names a path of the publisher's repository (guard/A8)");
      for (const [id, x] of Object.entries(identifiers).filter(([, x]) => !x.codeCovered)) assert.ok(out.includes(id), `${id} is not listed as not verified`);
      assert.match(out, /\bverified\b/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
