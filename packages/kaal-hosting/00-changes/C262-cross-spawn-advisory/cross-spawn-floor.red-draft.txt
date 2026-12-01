// hosting/C262 draft Cases T2031 and T2032. RED on main: cross-spawn is pinned and locked at 7.0.6.
// Delivered by the DO into 04-test/engineering-check/publisher/advisory-floor.test.mjs (imports as there).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { it } from "node:test";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PACKAGE = join(HERE, "../../..");
const FLOOR = [7, 1, 0];
/** True when `version` (an exact x.y.z) is at or above the floor. */
const atLeast = (version) => {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  assert.ok(m, `${version} is an exact version`);
  const parts = m.slice(1).map(Number);
  for (let i = 0; i < 3; i++) if (parts[i] !== FLOOR[i]) return parts[i] > FLOOR[i];
  return true;
};

it("hosting/T2031 [hosting/F132]: package.json pins cross-spawn to an exact version at or above the advisory floor", () => {
  const pinned = JSON.parse(readFileSync(join(PACKAGE, "package.json"), "utf8")).dependencies["cross-spawn"];
  assert.equal(atLeast(pinned), true, `cross-spawn ${pinned} is below ${FLOOR.join(".")}`);
});

it("hosting/T2032 [hosting/F132]: every cross-spawn entry of the repository lock resolves at or above the advisory floor", () => {
  const lock = JSON.parse(readFileSync(join(PACKAGE, "../../package-lock.json"), "utf8")).packages;
  const entries = Object.entries(lock).filter(([path]) => path.endsWith("node_modules/cross-spawn"));
  assert.ok(entries.length > 0, "the lock holds cross-spawn");
  for (const [path, { version }] of entries) assert.equal(atLeast(version), true, `${path} resolves ${version}, below ${FLOOR.join(".")}`);
});
