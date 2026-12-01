// hosting/T2080 (hosting/C285): the draft pull request function reads and writes nothing it was not asked to, and the GitHub adapters name no other KAAL package.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { it } from "node:test";
import { fileURLToPath } from "node:url";

const GITHUB = join(dirname(fileURLToPath(import.meta.url)), "../../../05-src/skills/kaal-hosting/scripts/github");

it("hosting/T2080 [hosting/A59]: app-pulls.ts sends only a POST with a fixed body, and no file under scripts/github imports another KAAL package", () => {
  const source = readFileSync(join(GITHUB, "app-pulls.ts"), "utf8");
  assert.deepEqual([...source.matchAll(/method:\s*"([A-Z]+)"/g)].map((m) => m[1]), ["POST"]);
  assert.match(source, /JSON\.stringify\(\{ title, head, base, body, draft: true \}\)/);
  for (const file of readdirSync(GITHUB).filter((f) => f.endsWith(".ts"))) {
    for (const m of readFileSync(join(GITHUB, file), "utf8").matchAll(/from\s+"(@kaihacksai\/[^"]+|kaal-[^"]+)"/g)) assert.fail(`${file} imports ${m[1]}`);
  }
});
