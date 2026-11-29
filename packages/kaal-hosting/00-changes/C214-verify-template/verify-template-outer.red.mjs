// hosting/C214 executable drafts (T1854, T1856 and T1858): the judge reads nothing and knows no ratchet, and the control is declared and not wired.
// RED on `main`: there is no `verifyTemplate` and no record. These Cases read the package's sources and the repository, which do not ship, so the DO
// delivers them unchanged as outer tests (`04-test/engineering-check/plan/verify-template.test.mjs`), reaching Hosting through its build by path, as
// hosting/C111's do. They run on a checkout where an implementation exists, where they pass, and a mutant of each rule fails them. Nothing reaches GitHub.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { it } from "node:test";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DO, HOTFIX, SYNC, declarations } from "../../04-test/package-check/pull-request-fixtures.mjs";

const PACKAGE = (() => { let d = dirname(fileURLToPath(import.meta.url)); while (!existsSync(join(d, "package.json"))) d = dirname(d); return d; })();
const hosting = await import(pathToFileURL(join(PACKAGE, "dist/skills/kaal-hosting/scripts/index.js")).href);
const SOURCE = join(PACKAGE, "05-src/skills/kaal-hosting/scripts/github/verify-template.ts");

const rendered = () => Object.fromEntries(declarations.map((d) => [hosting.templateName(d.type), hosting.renderTemplate(d)]));
const judge = (templates, decls = declarations) => hosting.verifyTemplate({ declarations: decls, templates });
const unpaired = (r) => r.findings.filter((f) => f.kind === "unpaired").map((f) => ({ file: f.file, problem: f.problem }));

it("hosting/T1854: the judge is pure: the same facts give the same answer in any order, nothing is changed, and it reads nothing of a pull request", () => {
  const good = rendered();
  const bad = { ...good, "do.md": good["do.md"] + "x" };
  const facts = { declarations: structuredClone(declarations), templates: structuredClone(bad) };
  const before = JSON.stringify(facts);
  const a = hosting.verifyTemplate(facts);
  assert.equal(JSON.stringify(facts), before, "the facts are not changed");
  assert.equal(Object.isFrozen(a) && Object.isFrozen(a.findings) && a.findings.every(Object.isFrozen), true, "the answer is frozen");
  assert.deepEqual(hosting.verifyTemplate({ declarations: [...declarations].reverse(), templates: Object.fromEntries(Object.entries(bad).reverse()) }), a, "order of the declarations or of the files does not matter");
  assert.deepEqual(hosting.verifyTemplate(facts), a, "the same facts, the same answer");
  const source = readFileSync(SOURCE, "utf8");
  for (const word of [/node:/, /fetch\(/, /process\./, /readFile/, /spawn/, /\bgit\b/i, /github/i, /\bbody\b/i]) assert.doesNotMatch(source, word, `the judge's source does not hold ${word}`);
});

it("hosting/T1856: the control is declared as a ratchet over its unpaired set, designed and advisory, with no baseline written and nothing wired", () => {
  const root = join(PACKAGE, "../..");
  const dir = "packages/kaal-hosting/14-operations/controls/CTL43-verify-template";
  const record = readFileSync(join(root, dir, "CTL43.md"), "utf8");
  assert.match(record, /^id: hosting\/CTL43$/m);
  assert.match(record, /^type: preventive$/m, "a ratchet is a strategy of a preventive control; advisory is the mode, which a flag sets");
  assert.match(record, /^strategy: ratchet$/m);
  assert.match(record, /^status: designed$/m);
  assert.match(record, /^has: \[hosting\/I26\]$/m);
  for (const field of ["baseline-source", "owner", "exit"]) assert.match(record, new RegExp(`^${field}: \\S`, "m"), `${field} is declared`);
  assert.match(record, /^baseline-source: .*baseline\.json$/m);
  assert.equal(existsSync(join(root, dir, "baseline.json")), false, "the baseline is recorded at adoption, by Hosting's adopting Change, never by this one");
  const flags = readFileSync(join(root, "engineering/14-operations/controls/flags.json"), "utf8");
  assert.equal(flags.includes("hosting/CTL43"), false, "no flag entry: entering is Engineering's");
  for (const file of ["ci.yml", "release.yml", "engineering.yml", "verify-triggers.yml"]) assert.equal(readFileSync(join(root, ".github/workflows", file), "utf8").includes("verifyTemplate"), false, `${file} does not run it`);
});

it("hosting/T1858: the unpaired set is a function of the declarations and the committed templates alone, and the judge knows no ratchet, census or baseline", () => {
  const good = rendered();
  const { "sync.md": gone, ...noSync } = good;
  const facts = { declarations, templates: { ...noSync, "wire.md": "x" } };
  const base = unpaired(hosting.verifyTemplate(facts));
  for (const extra of [{ baseline: ["unpaired:missing:sync.md"] }, { census: true }, { mode: "advisory" }]) {
    assert.deepEqual(unpaired(hosting.verifyTemplate({ ...facts, ...extra })), base, `${Object.keys(extra)} changes nothing: the set is read from the facts, never from a record of an earlier set`);
  }
  const source = readFileSync(SOURCE, "utf8");
  for (const word of [/ratchet/i, /census/i, /baseline/i, /kaal-controls/, /flags?\.json/, /\bmode\b/i]) assert.doesNotMatch(source, word, `the judge's source does not hold ${word}`);
});
