// Guard RED Cases (guard/T1923 and guard/T1924): the package declares no KAAL dependency it does not use and Hosting's
// composition is Engineering's, and Git is read in one place.
// Static: the Cases read the package's sources.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const PACKAGE = fileURLToPath(new URL("../../../packages/kaal-guard/", import.meta.url));
const manifest = JSON.parse(readFileSync(join(PACKAGE, "package.json"), "utf8"));
const modules = (dir) => readdirSync(join(PACKAGE, dir)).filter((f) => f.endsWith(".mjs")).map((f) => [`${dir}/${f}`, readFileSync(join(PACKAGE, dir, f), "utf8")]);
const walk = (dir) => readdirSync(join(PACKAGE, dir), { withFileTypes: true }).flatMap((e) => (e.name === "node_modules" ? [] : e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const specifiers = (source) => [...source.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*)["']([^"']+)["']/g)].map((m) => m[1]);

describe("guard/T1923: declared where used", () => {
  it("RED until the DO: no KAAL package is a dependency or devDependency, every runtime dependency is imported by lib/ or bin/", () => {
    const used = new Set([...modules("lib"), ...modules("bin")].flatMap(([, s]) => specifiers(s)).filter((s) => !s.startsWith("node:") && !s.startsWith(".")));
    assert.deepEqual(Object.keys(manifest.dependencies ?? {}).sort(), [...used].sort());
    const kaal = [...Object.keys(manifest.dependencies ?? {}), ...Object.keys(manifest.devDependencies ?? {})].filter((n) => n.startsWith("@kaihacksai/kaal-"));
    assert.deepEqual(kaal, []);
  });
  it("RED until the DO: nothing under packages/kaal-guard/ imports Hosting (the harness is Engineering's composition)", () => {
    const importers = walk(".").filter((f) => /\.(mjs|js)$/.test(f)).filter((f) => specifiers(readFileSync(join(PACKAGE, f), "utf8")).includes("@kaihacksai/kaal-hosting"));
    assert.deepEqual(importers, []);
  });
});

describe("guard/T1924: one Git reader", () => {
  it("RED until the DO: lib/git.mjs is the only module of lib/ that imports child_process to run git", () => {
    const readers = modules("lib").filter(([, s]) => specifiers(s).includes("node:child_process") && /["']git["']/.test(s)).map(([f]) => f);
    assert.deepEqual(readers, ["lib/git.mjs"]);
  });
});
