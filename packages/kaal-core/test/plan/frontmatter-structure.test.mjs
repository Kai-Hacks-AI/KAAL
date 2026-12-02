// core/C319 planned outer tests: frontmatter structure. Immutable to DO and CHECK.
// Corpus: the inputs of foundation/T2235 and foundation/T2236 (PR #3725).
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const repo = join(root, "..", "..");
const SUBSET = join(repo, "packages/kaal-foundation/lib/frontmatter.mjs");
const subset = async () => {
  assert.ok(existsSync(SUBSET), "foundation lib/frontmatter.mjs is not delivered yet (held RED until Foundation's DO)");
  return (await import(pathToFileURL(SUBSET).href)).frontmatter;
};
const core = async () => (await import(pathToFileURL(join(root, "dist/node/form.js")).href).catch(() => ({}))).readFrontmatter;

const BODY = "id: foundation/C1\ntitle: \"A: b\"\ntags: [x, y]\n";
const WANT = { id: "foundation/C1", title: "A: b", tags: ["x", "y"] };
const REFUSED = {
  "no block": "just text\n",
  "not closed": "---\nid: a\n",
  "block style": "---\nitems:\n  - a\n---\n",
  anchor: "---\nid: &x a\n---\n",
  tag: "---\nid: !!str a\n---\n",
  "duplicate key": "---\nid: a\nid: b\n---\n",
  "multi-line scalar": "---\nid: >\n  a\n---\n",
};

describe("Frontmatter structure (core/C319)", () => {
  it("core/T2221 [core/F157, core/A79]: for the inputs of foundation/T2235, Core's reader returns the known answers, under LF, CRLF and a byte order mark", async () => {
    const read = await core();
    assert.equal(typeof read, "function", "Core's reader is reachable");
    const sub = await subset();
    for (const eol of ["\n", "\r\n"]) for (const bom of ["", "﻿"]) {
      const text = bom + ("---\n" + BODY + "---\ntext\n").replace(/\n/g, eol);
      assert.deepEqual(read(text), WANT);
      assert.deepEqual(sub(text).data, read(text), "the subset and Core agree on accepted input");
    }
  });

  it("core/T2222 [core/F157, core/A79]: for the seven refused inputs of foundation/T2236, Core refuses or reads full YAML, never differing data, and the subset names its refusal", async () => {
    const read = await core();
    const sub = await subset();
    for (const [name, text] of Object.entries(REFUSED)) {
      const s = sub(text);
      assert.equal(s.ok, false, name + " is refused by the subset");
      assert.equal(typeof s.refusal, "string", name + " names its refusal");
      let full;
      try { full = read(text); } catch { full = undefined; }
      assert.ok(full === undefined || typeof full === "object", name + ": Core refuses it or reads it as full YAML");
    }
  });

  it("core/T2223 [core/F156, core/A79]: the schema judgement of one data object is the same whichever reader produced it, for a Capability, an Agent, a Skill and a Script frontmatter", async () => {
    const read = await core();
    const sub = await subset();
    const judge = (await import(pathToFileURL(join(root, "dist/frontmatter.js")).href).catch(() => ({}))).judgeFrontmatter;
    assert.equal(typeof judge, "function", "Core states the common structure as one judgement");
    for (const kind of ["Capability", "Agent", "Skill", "Script"]) {
      const text = `---\ntype: Core/${kind}\nname: x\n---\n`;
      assert.deepEqual(judge(read(text)), judge(sub(text).data), kind + " is judged alike from either reader");
    }
  });

  it("core/T2224 [core/F156, core/A79]: Core still declares yaml, no Core source imports Foundation's reader, and Foundation declares no YAML dependency", () => {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    assert.ok(pkg.dependencies?.yaml ?? pkg.devDependencies?.yaml ?? JSON.stringify(pkg).includes("\"yaml\""), "Core still declares yaml");
    const files = (d, out = []) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? files(p, out) : out.push(p); } return out; };
    const bad = files(join(root, "src")).filter((f) => /foundation\/frontmatter|kaal-foundation\/lib\/frontmatter/.test(readFileSync(f, "utf8")));
    assert.deepEqual(bad, [], "no Core source imports Foundation's reader (no migration)");
    const fp = JSON.parse(readFileSync(join(repo, "packages/kaal-foundation/package.json"), "utf8"));
    assert.equal(fp.dependencies?.yaml, undefined, "Foundation declares no YAML dependency");
    assert.ok(existsSync(SUBSET), "RED until Foundation delivers lib/frontmatter.mjs, held to its DO");
  });
});
