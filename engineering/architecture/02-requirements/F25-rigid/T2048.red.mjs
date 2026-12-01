// Case architecture/T2048 tests: architecture/F25
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const PATH = fileURLToPath(new URL("../../03-architecture/A104-rigid/A104.md", import.meta.url));
function load() {
  assert.ok(existsSync(PATH), "architecture/A104 does not exist");
  const text = readFileSync(PATH, "utf8");
  const m = /```json rigid\r?\n([\s\S]*?)```/.exec(text);
  assert.ok(m, "A104 has no rigid block");
  return { text, rigid: JSON.parse(m[1]) };
}
export const id = 'architecture/T2048';
export const tests = ['architecture/F25'];
export const title = 'every application names its owner, rigid contract, dynamic discovery and UNKNOWN condition; the first is engineering/C60 applied by Engineering';
export function run() {
  const { rigid } = load();
  const apps = rigid.applications ?? [];
  assert.ok(apps.length > 0, 'no applications');
  for (const a of apps) {
    for (const f of ['change', 'owner', 'contract', 'discovery', 'unknown']) {
      assert.ok(typeof a[f] === 'string' && a[f].length > 0, `${a.change} has no ${f}`);
    }
  }
  assert.equal(apps[0].change, 'engineering/C60');
  assert.equal(apps[0].owner, 'engineering');
}
