// Guard RED Cases (guard/T1906): verify's declared form credits a quoted argument with shell parameter expansion, and
// still refuses a GitHub expression. Static: the Cases write workflow files in a temporary repository and read declarations.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

const GITHUB = new URL("../../../packages/kaal-guard/lib/github.mjs", import.meta.url).href;
const { declarations } = await import(GITHUB);
const dirs = [];
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** The check names a one-step workflow declares, given the step's `run:` line. */
function declared(step) {
  const dir = mkdtempSync(join(tmpdir(), "guard-form-"));
  dirs.push(dir);
  mkdirSync(join(dir, ".github", "workflows"), { recursive: true });
  writeFileSync(join(dir, ".github", "workflows", "w.yml"), `on: push\njobs:\n  a:\n    steps:\n      - ${step}\n`);
  return declarations(dir).filter((d) => !d.every && !d.verify).map((d) => d.name);
}
const RUN = "run: npx --no kaal-guard run --check X --github";

describe("guard/T1906: verify's declared form and shell parameter expansion", () => {
  it("RED until the fix: the merge-group form, --base-ref \"${BASE_REF#refs/heads/}\", declares the check", () => {
    assert.deepEqual(declared(`${RUN} --base "$(git rev-parse HEAD)" --base-ref "\${BASE_REF#refs/heads/}"`), ["X"]);
  });
  it("RED until the fix: a quoted ${VAR} declares the check", () => {
    assert.deepEqual(declared(`${RUN} --head "\${HEAD}"`), ["X"]);
  });
  it("control: a quoted GitHub expression declares nothing", () => {
    assert.deepEqual(declared(`${RUN} --head "\${{ github.sha }}"`), []);
  });
  it("control: a plain GitHub expression declares nothing", () => {
    assert.deepEqual(declared(`${RUN} \${{ inputs.extra }}`), []);
  });
  it("control: a shell operator after the invocation declares nothing", () => {
    assert.deepEqual(declared(`${RUN} --base-ref "\${BASE_REF}" || true`), []);
  });
  it("control: --check ${{ matrix.check }} keeps its own reading", () => {
    assert.deepEqual(declared("run: npx --no kaal-guard run --check ${{ matrix.check }} --github"), []);
  });
});
