// hosting/C214 executable drafts (T1849 to T1858): verify Template judges the committed pull request templates against the render of their declarations.
// RED on `main`: `verifyTemplate` does not exist. They use the declarations of hosting/C113's fixtures and run on a checkout where an implementation
// exists, where they pass, and a mutant of each rule fails them. The DO turns them into delivered Cases unchanged
// (`04-test/package-check/verify-template.test.mjs`). They write only to the operating system's temporary directory.
import assert from "node:assert/strict";
import { it } from "node:test";
import { join } from "node:path";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import * as hosting from "@kaihacksai/kaal-hosting";
import { DO, HOTFIX, SYNC, declarations } from "../../04-test/package-check/pull-request-fixtures.mjs";

const rendered = () => Object.fromEntries(declarations.map((d) => [hosting.templateName(d.type), hosting.renderTemplate(d)]));
const judge = (templates, decls = declarations) => hosting.verifyTemplate({ declarations: decls, templates });
const differs = (r) => r.findings.filter((f) => f.kind === "differs").map((f) => f.file);
const unpaired = (r) => r.findings.filter((f) => f.kind === "unpaired").map((f) => ({ file: f.file, problem: f.problem }));

it("hosting/T1849: a committed template that is exactly the render of its declaration passes, for every declared type", () => {
  const withVisible = { ...SYNC, visible: "This pull request is a merge of main and nothing else." };
  const withoutIntro = (({ intro, ...rest }) => rest)(DO);
  for (const decls of [declarations, [withVisible], [withoutIntro, HOTFIX]]) {
    const files = Object.fromEntries(decls.map((d) => [hosting.templateName(d.type), hosting.renderTemplate(d)]));
    const r = judge(files, decls);
    assert.equal(r.verdict, "PASS");
    assert.deepEqual(r.findings, []);
  }
});

it("hosting/T1850: a template that is not the render is a finding naming the file, the type and the first line that differs", () => {
  const good = rendered();
  const lines = good["do.md"].split("\n");
  const edit = (f) => ({ ...good, "do.md": f(good["do.md"]) });
  const cases = {
    "guidance changed": edit((t) => t.replace("What this DO delivers.", "What this DO delivered.")),
    "chapter renamed": edit((t) => t.replace("## Implement", "## Implementation")),
    "chapter removed": edit((t) => t.replace(/## Refactor[\s\S]*$/, "")),
    "chapter added": edit((t) => t + "## Extra\n\n<!-- more -->\n"),
    "chapters reordered": edit((t) => t.replace("## Change", "## TMP").replace("## Implement", "## Change").replace("## TMP", "## Implement")),
    "a line added": edit((t) => "stray\n" + t),
    "a trailing space": edit((t) => t.replace("-->\n", "--> \n")),
    "no final line end": edit((t) => t.slice(0, -1)),
    "CRLF line ends": edit((t) => t.replace(/\n/g, "\r\n")),
    "the declaration line names another type": edit((t) => t.replace("KAAL-PR-template: DO", "KAAL-PR-template: PLAN")),
  };
  for (const [what, files] of Object.entries(cases)) {
    const r = judge(files);
    assert.equal(r.verdict, "FAIL", what);
    assert.deepEqual(differs(r), ["do.md"], what);
    const f = r.findings[0];
    assert.equal(f.type, "DO", what);
    assert.equal(Number.isInteger(f.line) && f.line >= 1, true, `${what}: the first line that differs is a number from 1`);
  }
  const moved = judge(cases["guidance changed"]).findings[0].line;
  assert.equal(lines[moved - 1].includes("What this DO delivers."), true, "the line is the first one that differs, counted from 1");
});

it("hosting/T1851: a declared type with no template and a template with no declaration are findings of their own kind, never judged as a difference, and nothing paired is UNKNOWN with every unpaired item still listed", () => {
  const good = rendered();
  const { "sync.md": gone, ...noSync } = good;
  const a = judge(noSync);
  assert.equal(a.verdict, "FAIL", "an unpaired item is a finding: the ratchet, not this judge, allows the ones known at adoption");
  assert.deepEqual(unpaired(a), [{ file: "sync.md", problem: "missing" }]);
  assert.deepEqual(differs(a), [], "nothing was compared with a template that is not there");
  const b = judge({ ...good, "wire.md": "hand written\n" });
  assert.equal(b.verdict, "FAIL");
  assert.deepEqual(unpaired(b), [{ file: "wire.md", problem: "undeclared" }]);
  const both = judge({ ...noSync, "a.md": "x" });
  assert.deepEqual(both.findings.map((f) => f.file), ["a.md", "sync.md"], "sorted by file, whichever kind comes first");
  for (const r of [a, b, both]) assert.match(r.message, /unpaired/, "the message says that some are unpaired");
  assert.equal(judge({ ...good, "notes.txt": "x", "sub/do.md": "x" }).verdict, "PASS", "only top-level .md files are templates, as checkTemplates reads them");
  const none = judge({ "wire.md": "x" });
  assert.equal(none.verdict, "UNKNOWN", "nothing paired is nothing judged, never a pass");
  assert.match(none.message, /nothing|no template/i);
  assert.deepEqual(unpaired(none).map((u) => `${u.problem}:${u.file}`), ["undeclared:wire.md", "missing:do.md", "missing:hotfix.md", "missing:sync.md"].sort(), "UNKNOWN says nothing could be compared; it does not hide the unpaired items");
  const seven = ["PLAN", "DO", "ACT", "WIRE", "PROMOTION", "SYNC", "HOTFIX"].map((type) => ({ type, chapters: [{ name: "Change", guidance: "g" }] }));
  const census = judge({}, seven);
  assert.equal(census.verdict, "UNKNOWN");
  assert.deepEqual(census.findings.map((f) => f.name), seven.map((d) => `unpaired:missing:${d.type.toLowerCase()}.md`).sort(), "all seven stay visible, by their stable names, for the census at adoption");
});

it("hosting/T1852: unreadable facts are UNKNOWN with the cause, never a pass", () => {
  const good = rendered();
  const cases = [
    [{ templates: good }, /declarations/],
    [{ declarations: "x", templates: good }, /declarations/],
    [{ declarations, templates: [] }, /templates/],
    [{ declarations, templates: null }, /templates/],
    [{ declarations }, /templates/],
    [{ declarations: [{ ...DO, type: "do" }], templates: good }, /type/],
    [{ declarations: [DO, DO], templates: good }, /DO/],
    [{ declarations: [{ ...DO, chapters: [DO.chapters[0], DO.chapters[0]] }], templates: good }, /twice|declared/],
    [{ declarations, templates: { ...good, "do.md": 42 } }, /do\.md/],
    [{ declarations, templates: { ...good, "do.md": Buffer.from("x") } }, /do\.md/],
    [undefined, /facts|declarations/],
  ];
  for (const [facts, cause] of cases) {
    const r = hosting.verifyTemplate(facts);
    assert.equal(r.verdict, "UNKNOWN", JSON.stringify(facts && Object.keys(facts)));
    assert.match(r.message, cause);
    assert.deepEqual(r.findings, [], "an unreadable fact gives no finding of its own");
  }
});

it("hosting/T1853: one definition: the judge finds exactly what checkTemplates finds, and takes the render from the same function", async () => {
  const dir = mkdtempSync(join(tmpdir(), "kaal-t1853-"));
  try {
    const files = { ...rendered(), "do.md": rendered()["do.md"].replace("## Refactor", "## Refactoring"), "hotfix.md": "hand written\n" };
    for (const [file, text] of Object.entries(files)) writeFileSync(join(dir, file), text);
    const asked = await hosting.checkTemplates(declarations, dir);
    const judged = judge(files);
    assert.deepEqual(differs(judged), asked.problems.filter((p) => p.problem === "differs").map((p) => p.file));
    assert.deepEqual(unpaired(judge(Object.fromEntries(Object.entries(files).filter(([f]) => f !== "sync.md")))), [{ file: "sync.md", problem: "missing" }]);
    assert.equal(judge(rendered(), [{ ...DO, chapters: [{ ...DO.chapters[0], guidance: "Changed in the declaration." }, ...DO.chapters.slice(1)] }, HOTFIX, SYNC]).verdict, "FAIL", "the declaration is the source: a template that was right is wrong once the declaration moves");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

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
  const source = readFileSync(fileURLToPath(import.meta.resolve("@kaihacksai/kaal-hosting")).replace(/dist[\\/].*$/, "05-src/skills/kaal-hosting/scripts/github/verify-template.ts"), "utf8");
  for (const word of [/node:/, /fetch\(/, /process\./, /readFile/, /spawn/, /\bgit\b/i, /github/i, /\bbody\b/i]) assert.doesNotMatch(source, word, `the judge's source does not hold ${word}`);
});

it("hosting/T1855: findings are sorted by file, and a file is judged by its name, not by the declaration line it holds", () => {
  const good = rendered();
  const r = judge({ ...good, "sync.md": good["sync.md"] + "x", "do.md": good["do.md"] + "x", "hotfix.md": good["hotfix.md"] + "x" }, [SYNC, HOTFIX, DO]);
  assert.deepEqual(differs(r), ["do.md", "hotfix.md", "sync.md"]);
  assert.match(r.message, /3/, "the message counts the findings");
  const swapped = judge({ ...good, "do.md": good["sync.md"], "sync.md": good["do.md"] });
  assert.equal(swapped.verdict, "FAIL", "a template of another type under this name differs");
  assert.deepEqual(differs(swapped), ["do.md", "sync.md"]);
  assert.equal(judge(good).message.includes("0"), false, "a pass does not announce a count of nothing");
});

it("hosting/T1856: the control is declared as a ratchet over its unpaired set, designed and advisory, with no baseline written and nothing wired", () => {
  const root = fileURLToPath(new URL("../../../../", import.meta.url));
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

it("hosting/T1857: every finding has a stable unique name, so a ratchet can compare them, and only the unpaired ones can be allowed", () => {
  const good = rendered();
  const { "sync.md": gone, ...noSync } = good;
  const named = judge({ ...noSync, "wire.md": "x", "do.md": good["do.md"] + "x" });
  assert.deepEqual(named.findings.map((f) => f.name), ["differs:do.md", "unpaired:missing:sync.md", "unpaired:undeclared:wire.md"]);
  assert.equal(new Set(named.findings.map((f) => f.name)).size, named.findings.length, "unique");
  const other = judge({ ...noSync, "wire.md": "completely other text", "do.md": "z" + good["do.md"].slice(1) });
  assert.deepEqual(other.findings.map((f) => f.name), named.findings.map((f) => f.name), "the name does not move when the content or the line moves");
  assert.equal(named.findings.every((f) => /^(differs|unpaired):/.test(f.name) && !/\d/.test(f.name)), true, "the name holds the kind and the file, never a number");
  assert.deepEqual(named.findings.map((f) => f.kind), ["differs", "unpaired", "unpaired"], "the kind tells the ratchet which findings it may allow: a difference is never one of them");
});

it("hosting/T1858: the unpaired set is a function of the declarations and the committed templates alone, and the judge knows no ratchet, census or baseline", () => {
  const good = rendered();
  const { "sync.md": gone, ...noSync } = good;
  const facts = { declarations, templates: { ...noSync, "wire.md": "x" } };
  const base = unpaired(hosting.verifyTemplate(facts));
  for (const extra of [{ baseline: ["unpaired:missing:sync.md"] }, { census: true }, { mode: "advisory" }]) {
    assert.deepEqual(unpaired(hosting.verifyTemplate({ ...facts, ...extra })), base, `${Object.keys(extra)} changes nothing: the set is read from the facts, never from a record of an earlier set`);
  }
  const source = readFileSync(fileURLToPath(import.meta.resolve("@kaihacksai/kaal-hosting")).replace(/dist[\\/].*$/, "05-src/skills/kaal-hosting/scripts/github/verify-template.ts"), "utf8");
  for (const word of [/ratchet/i, /census/i, /baseline/i, /kaal-controls/, /flags?\.json/, /\bmode\b/i]) assert.doesNotMatch(source, word, `the judge's source does not hold ${word}`);
});
