// hosting/C219 draft Case T1888. It runs from the repository root: node --test retype.red.mjs
// RED until the DO retypes Hosting's Node. It reads Core's definitions and Hosting's Node as they are in the repository.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..", "..", "..", "..");
const DEFINITIONS = join(ROOT, "packages/kaal-core/payload/core");
const NODE = join(ROOT, "packages/kaal-hosting/kaal/Hosting.md");
const OLD_ID = "f72271c291ef6f15a7bea234111616e5213af57160daa11d0db1045e83267a94";

const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

test("hosting/T1888 Hosting's Node is a KAAL Capability, by the id of Core's Definition", () => {
  const capability = sha(readFileSync(join(DEFINITIONS, "KAAL-Capability.md")));
  const text = readFileSync(NODE, "utf8").replace(/\r\n/g, "\n");
  assert.ok(text.startsWith(`---\nname: Hosting\ntype:\n  name: KAAL Capability\n  id: ${capability}\n---\n`), text.slice(0, 200));
  assert.equal(text.includes(OLD_ID), false, "the Extension id is still named");
  assert.equal(/KAAL Extension/.test(text), false, "the Node still names the Extension");
});
