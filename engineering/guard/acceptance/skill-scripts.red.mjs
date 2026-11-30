// Guard RED Case (guard/T45, amended in guard/C228): the Skill carries exactly walk.mjs and ask.mjs as scripts, each
// importing only Node's own modules and its sibling, naming no consumer. RED until the DO writes them and changes
// guard/T45 itself. Static: the Case reads the package's sources, it runs nothing.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const SKILL = fileURLToPath(new URL("../../../packages/kaal-guard/skills/kaal-guard/", import.meta.url));

describe("guard/T45 amended: the Skill's scripts", () => {
  it("RED until the DO: the Skill carries exactly scripts/walk.mjs and scripts/ask.mjs", () => {
    const dir = join(SKILL, "scripts");
    assert.ok(existsSync(dir), "the Skill has no scripts folder");
    assert.deepEqual(readdirSync(dir).sort(), ["ask.mjs", "walk.mjs"]);
  });
  it("RED until the DO: each script imports only Node's own modules and its sibling, and names no consumer", () => {
    for (const name of ["ask.mjs", "walk.mjs"]) {
      const text = readFileSync(join(SKILL, "scripts", name), "utf8");
      for (const [, from] of text.matchAll(/from "([^"]+)"/g)) assert.match(from, /^(node:[a-z/]+|\.\/(walk|ask)\.mjs)$/, `${name} imports ${from}`);
      assert.doesNotMatch(text, /\bKAAL\b|Kai-Hacks-AI/, `${name} names a particular consumer`);
    }
  });
});
