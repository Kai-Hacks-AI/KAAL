// Case architecture/T2052 tests: architecture/F26
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A105-solution-delivery/", import.meta.url));
function load() {
  const p = DIR + "A105.md";
  assert.ok(existsSync(p), "architecture/A105 does not exist");
  const text = readFileSync(p, "utf8");
  const m = /```json principle\r?\n([\s\S]*?)```/.exec(text);
  assert.ok(m, "A105 has no principle block");
  return { text, principle: JSON.parse(m[1]) };
}
export const id = 'architecture/T2052';
export const tests = ['architecture/F26'];
export const title = 'current Solution N is published as .kaal, candidate Solution N+1 is prospective in Engineering; subordinate and related concepts are named, none defines the principle';
export function run() {
  const { principle: p } = load();
  assert.deepEqual(p.generations.map((g) => [g.solution, g.delivery, g.state]), [["N", ".kaal", "published"], ["N+1", "engineering", "prospective"]]);
  for (const s of ["npmjs", "execution environments", "git hooks", "github workflows"]) assert.ok(p.subordinate.map((x) => x.toLowerCase()).includes(s), `${s} is not named subordinate`);
  for (const r of ["RIGID", "Developing and Learning, with RUBICON as the transition", "Engineering lifecycle", "Controls and verification", "Promotion and release", "Distribution and provisioning", "Human and agent interaction"]) assert.ok(p.elaboratedSeparately.includes(r), `${r} is not listed`);
}
