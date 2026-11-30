// Guard RED Cases (guard/T1938 and guard/T1939): the outer acceptance suite runs in Engineering's lane, and the package
// declares no KAAL package. RED until the DO. Static: the Cases read the sources.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const PACKAGE = fileURLToPath(new URL("../../../packages/kaal-guard/", import.meta.url));
const MOVED = fileURLToPath(new URL("./package/", import.meta.url));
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
  });
});
