// hosting/C219 draft Case T1894. It runs from the repository root: node --test retype.red.mjs
// RED until the DO retypes Hosting's Node. It judges Hosting alone: it reads no other package. The DO delivers it unchanged as a
// package-check Case that scans the installed package. The needles are built from parts so this file does not hold them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PACKAGE = resolve(HERE, "..", "..");
const ROOT = resolve(PACKAGE, "..", "..");
const OLD_ID = ["f72271c291ef6f15a7bea2341116", "16e5213af57160daa11d0db1045e83267a94"].join("");
const OLD_TYPE = ["KAAL", "Extension"].join(" ");

const files = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? files(path) : [path];
});

test("hosting/T1894 Hosting's Node is a KAAL Capability and no shipped file names the Extension", () => {
  const out = mkdtempSync(join(tmpdir(), "c219-"));
  symlinkSync(join(ROOT, "node_modules"), join(out, "node_modules"), "dir");
  execFileSync(process.execPath, [join(PACKAGE, "04-test/engineering-check/build.mjs"), "--out", out], { cwd: PACKAGE, stdio: "ignore" });
  const shipped = join(out, "dist");

  const node = readFileSync(join(shipped, "kaal/Hosting.md"), "utf8").replace(/\r\n/g, "\n");
  assert.match(node, /^---\nname: Hosting\ntype:\n {2}name: KAAL Capability\n {2}id: [0-9a-f]{64}\n---\n/, node.slice(0, 200));

  const named = files(shipped).filter((path) => {
    const text = readFileSync(path, "utf8");
    return text.includes(OLD_ID) || text.includes(OLD_TYPE);
  });
  assert.deepEqual(named.map((path) => path.slice(shipped.length + 1)), []);
});
