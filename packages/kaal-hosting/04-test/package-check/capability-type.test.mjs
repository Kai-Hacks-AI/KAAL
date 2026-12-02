// os-need: platforms=linux,macos,windows; classification=text-scan; confidence=estimated
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { it } from "node:test";
import { fileURLToPath } from "node:url";

const installed = dirname(fileURLToPath(import.meta.resolve("@kaihacksai/kaal-hosting/package.json")));
// The old type is named by its id and its name. They are built from parts so this file does not hold them itself.
const OLD_ID = ["f72271c291ef6f15a7bea2341116", "16e5213af57160daa11d0db1045e83267a94"].join("");
const OLD_TYPE = ["KAAL", "Extension"].join(" ");

const files = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? files(path) : [path];
});

it("hosting/T1894 [hosting/I12, hosting/F52]: Hosting's Node is typed by KAAL Capability, and no shipped file names the Extension type or its id", () => {
  const shipped = join(installed, "dist");
  const node = readFileSync(join(shipped, "kaal", "Hosting.md"), "utf8").replace(/\r\n/g, "\n");
  assert.match(node, /^---\nname: Hosting\ntype:\n {2}name: KAAL Capability\n {2}id: [0-9a-f]{64}\n---\n/);

  const naming = files(shipped).filter((path) => {
    const text = readFileSync(path, "utf8");
    return text.includes(OLD_ID) || text.includes(OLD_TYPE);
  });
  assert.deepEqual(naming.map((path) => path.slice(shipped.length + 1).split("\\").join("/")), []);
});
