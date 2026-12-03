// core/C337 planned outer tests: the independence expectation. Immutable to DO and CHECK.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DEF = join(root, "payload/core/Independence.md");
const definition = () => { assert.ok(existsSync(DEF), "payload/core/Independence.md is not delivered yet (RED until the DO)"); return readFileSync(DEF, "utf8"); };
const judge = async () => {
  const p = join(root, "dist/independence.js");
  assert.ok(existsSync(p), "dist/independence.js is not built yet (RED until the DO)");
  return (await import(pathToFileURL(p).href)).judgeIndependence;
};
const rules = (r) => r.findings.map((f) => f.rule);
const facts = (over = {}) => ({
  name: "@kaihacksai/kaal-x",
  dependencies: { "@kaihacksai/kaal-foundation": "1", "@kaihacksai/kaal-hosting": "1", yaml: "2.9.1" },
  devDependencies: {},
  imports: [{ specifier: "@kaihacksai/kaal-foundation" }, { specifier: "@kaihacksai/kaal-hosting" }, { specifier: "yaml" }],
  licences: { yaml: "ISC" },
  licencePolicy: ["ISC", "MIT", "Apache-2.0", "BSD-3-Clause"],
  reimplements: [],
  docs: { complementaryValue: true, usage: true, standalone: true, inSkill: true, text: "Works with KAAL products; runs standalone.\n" },
  ...over,
});

describe("Independence expectation (core/C337)", () => {
  it("core/T2313 [core/F161, core/A81]: the Definition states the independence expectation and CASE names it", () => {
    const text = definition();
    for (const must of ["Foundation", "Hosting", "reimplement", "third-party", "licen", "policy", "optional", "standalone", "hidden", "UNKNOWN"]) assert.ok(text.includes(must), `the Definition states ${must}`);
    assert.ok(/Independence/.test(readFileSync(join(root, "payload/core/CASE.md"), "utf8")), "CASE names it");
  });

  it("core/T2314 [core/F162, core/A81]: the Definition states the documentation expectation and forbids no word, path or repository name", () => {
    const text = definition();
    for (const must of ["complementary", "standalone", "terminology", "Skill"]) assert.ok(text.includes(must), `the Definition states ${must}`);
    assert.ok(/no (word|expectation forbids)/i.test(text) || /forbids? no/i.test(text), "no word, path or repository name is forbidden");
  });

  it("core/T2315 [core/F161, core/A81]: the judge finds dependency for another product, accepts Foundation and Hosting, and finds hidden for a used product with no declared dependency", async () => {
    const j = await judge();
    assert.deepEqual(rules(j(facts())), [], "Foundation, Hosting and a licensed third party are accepted");
    assert.ok(rules(j(facts({ dependencies: { "@kaihacksai/kaal-controls": "1" } }))).includes("dependency"));
    assert.ok(rules(j(facts({ devDependencies: { "@kaihacksai/kaal-core": "1" } }))).includes("dependency"), "a dev dependency counts");
    assert.ok(rules(j(facts({ imports: [{ specifier: "@kaihacksai/kaal-testing" }] }))).includes("hidden"), "a used product with no declared dependency is hidden");
    assert.deepEqual(rules(j(facts({ imports: [{ specifier: "@kaihacksai/kaal-testing", optional: true }] }))), [], "optional utilization with standalone operation is not a hard dependency");
    assert.ok(rules(j(facts({ reimplements: ["file reading"] }))).includes("reimplemented"), "functionality Hosting supplies must be reused");
    const f = j(facts({ name: "@kaihacksai/kaal-foundation", dependencies: { "@kaihacksai/kaal-hosting": "1" }, imports: [{ specifier: "@kaihacksai/kaal-hosting" }] }));
    assert.ok(!rules(f).includes("dependency"), "Foundation may depend on Hosting");
  });

  it("core/T2316 [core/F161, core/F162, core/N38, core/A81]: any fact not supplied is UNKNOWN, the word KAAL is no finding, and a product lacking the value, usage or standalone statements is a finding", async () => {
    const j = await judge();
    for (const missing of ["dependencies", "imports", "docs"]) { const f = facts(); delete f[missing]; assert.equal(j(f).verdict, "UNKNOWN", `${missing} not supplied is UNKNOWN`); }
    assert.equal(j(facts({ licences: {} })).verdict, "UNKNOWN", "a third-party dependency with no licence supplied is UNKNOWN");
    { const f = facts(); delete f.licencePolicy; assert.equal(j(f).verdict, "UNKNOWN", "no policy supplied is UNKNOWN"); }
    assert.ok(rules(j(facts({ licences: { yaml: "GPL-3.0" } }))).includes("licence"), "a licence outside the applicable policy is a finding, stating it is not enough");
    assert.deepEqual(rules(j(facts({ docs: { complementaryValue: true, usage: true, standalone: true, inSkill: true, text: "KAAL KAAL kaal-x in the KAAL repository\\n" } }))), [], "the word KAAL is no finding");
    assert.ok(rules(j(facts({ docs: { complementaryValue: false, usage: true, standalone: true, text: "" } }))).includes("value"));
    assert.ok(rules(j(facts({ docs: { complementaryValue: true, usage: true, standalone: false, inSkill: true, text: "" } }))).includes("standalone"));
    assert.ok(rules(j(facts({ docs: { complementaryValue: true, usage: true, standalone: true, inSkill: false, text: "" } }))).includes("skill"), "the statements must be discoverable through the Skill");
  });
});
