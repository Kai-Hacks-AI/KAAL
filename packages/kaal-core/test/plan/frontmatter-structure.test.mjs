// core/C319 planned outer tests: frontmatter structure. Immutable to DO and CHECK.
// Core judges data; no parser from Foundation is needed or imported.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const mod = async () => {
  const p = join(root, "dist/frontmatter.js");
  assert.ok(existsSync(p), "dist/frontmatter.js is built");
  return import(pathToFileURL(p).href);
};
const KINDS = ["Capability", "Agent", "Skill", "Script"];
const bytes = (s) => new TextEncoder().encode(s);
const doc = (kind, extra = "") => bytes(`---\ntype: Core/${kind}\nname: x\n${extra}---\n`);

describe("Frontmatter structure (core/C319)", () => {
  it("core/T2221 [core/F156, core/A79]: Core states the common structure once, and the frontmatter of a Capability, an Agent, a Skill and a Script each conforms to it and is judged valid", async () => {
    const { validate, commonTypes } = await mod();
    assert.ok(commonTypes && typeof commonTypes === "object", "Core states the common structure once, as commonTypes");
    for (const kind of KINDS) {
      assert.ok(commonTypes[`Core/${kind}`], `the structure covers ${kind}`);
      assert.equal(validate(doc(kind), commonTypes).verdict, "valid", kind + " is judged valid");
    }
  });

  it("core/T2222 [core/F156, core/A79]: the same data object is judged identically whether it came from reading the text or was supplied directly, so the judgement does not depend on the parser", async () => {
    const { validate, commonTypes, validateData } = await mod();
    assert.equal(typeof validateData, "function", "Core judges a data object directly");
    for (const kind of KINDS) {
      const fromText = validate(doc(kind), commonTypes);
      const fromData = validateData({ type: `Core/${kind}`, name: "x" }, commonTypes);
      assert.deepEqual(fromData, fromText, kind + " is judged alike from text and from data");
    }
  });

  it("core/T2223 [core/F157, core/A79]: a capability owner's supplied Type is judged by the same rules as Core's own, Core reads nothing of its content, and a key no Type allows is a finding", async () => {
    const { validate, commonTypes } = await mod();
    const types = { ...commonTypes, "Owner/Extra": { keys: { name: { value: "name", required: true }, level: { value: "enum", values: ["a", "b"] } } } };
    assert.equal(validate(bytes("---\ntype: Owner/Extra\nname: x\nlevel: a\n---\n"), types).verdict, "valid");
    const bad = validate(bytes("---\ntype: Owner/Extra\nname: x\nlevel: c\n---\n"), types);
    assert.equal(bad.verdict, "invalid", "a value outside the supplied Type's enum is judged by the same rules");
    const stray = validate(doc("Skill", "invented: 1\n"), commonTypes);
    assert.ok(stray.findings.some((f) => f.key === "invented"), "a key no Type allows is a finding");
  });

  it("core/T2224 [core/A79]: no Core source imports Foundation's parser, so Core's reading is unchanged by this Change and its adoption is left to a separate Change", () => {
    const files = (d, out = []) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? files(p, out) : out.push(p); } return out; };
    const bad = files(join(root, "src")).filter((f) => /kaal-foundation\/(lib\/)?frontmatter|foundation\/frontmatter/.test(readFileSync(f, "utf8")));
    assert.deepEqual(bad, []);
    assert.ok(/#node\/form/.test(readFileSync(join(root, "src/frontmatter.ts"), "utf8")), "Core still reads through #node/form");
  });
});
