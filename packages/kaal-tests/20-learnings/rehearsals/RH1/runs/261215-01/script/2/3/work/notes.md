# Test Case Standard Conformance Notes (`pkg`)

## Commands Observed

All checks were run from the workspace root with `kaal-tests` (`skills/kaal-tests/scripts/kaal-tests.js`):

- `node skills/kaal-tests/scripts/kaal-tests.js verify self` -> `PASS` (exit `0`, `kaal-shares/result@1`).
- `node skills/kaal-tests/scripts/kaal-tests.js verify standard pkg` -> `FAIL` (exit `1`, `kaal-shares/result@1`), reporting three diagnostics:
  - `runs-another-case`: `11-requirements/chains.test.mjs`
  - `case-without-verifies`: `11-requirements/unnamed.test.mjs`
  - `case-not-beside-target`: `13-source/far.test.mjs`
- `node skills/kaal-tests/scripts/kaal-tests.js check-test-cases pkg` -> exit `0` (`kaal-tests/check-test-cases@1`), reporting the exact same three violations and zero `stored-reverse-link` violations.
- `node skills/kaal-tests/scripts/kaal-tests.js verify pkg` -> exit `0` (`kaal-tests/observer@1`), reporting `GREEN`, `execution: "succeeded"`, and `complete: true` for the three Cases that declare `verifies` (`22222222-bbbb-4bbb-8bbb-000000000001`, `...002`, `...004`), while omitting `11-requirements/unnamed.test.mjs` (`...003`).
- `node skills/kaal-tests/scripts/kaal-tests.js verify 22222222-bbbb-4bbb-8bbb-000000000003 pkg` -> exit `0` (`GREEN`, `complete: true`), and `kaal-tests run pkg/11-requirements/unnamed.test.mjs` -> exit `0` (`1 test`, `1 pass`).

All six files in `pkg` (`11-requirements/REQ1.md`, `11-requirements/REQ2.md`, `11-requirements/good.test.mjs`, `11-requirements/chains.test.mjs`, `11-requirements/unnamed.test.mjs`, `13-source/far.test.mjs`) were also inspected directly.

## What These Findings Establish

1. **Tool operational status:** `verify self` passes, establishing that the installed `kaal-tests` skill script runs its bundled self-check without error.
2. **Structural conformance of `pkg/*.test.mjs` against the Test Case standard (`verify standard pkg`):**
   - `11-requirements/good.test.mjs` (`TC1`) conforms to the six rules enforced by `verify standard` (`CASE_RULES`): it has a valid `TC<n>` id (`TC1`), a `guid`, and `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]` resolving to `11-requirements/REQ1.md` in the same directory (`11-requirements`), and it neither runs another Case nor reads Case output.
   - `11-requirements/chains.test.mjs` (`TC2`) violates `runs-another-case` because it calls `spawnSync(process.execPath, ['--test', 'good.test.mjs'])` to run another Test Case directly rather than leaving Case execution to the Runner.
   - `11-requirements/unnamed.test.mjs` (`TC3`) violates `case-without-verifies` because its frontmatter omits `verifies` and names no requirement/target GUID.
   - `13-source/far.test.mjs` (`TC4`) violates `case-not-beside-target` because it lives in `13-source/` rather than in `11-requirements/` beside the target it verifies (`11-requirements/REQ2.md`, `11111111-aaaa-4aaa-8aaa-000000000002`).
3. **Additional static facts checked in `pkg`:**
   - None of the four Cases violate `case-id-invalid`, `unresolved-verifies`, or `reads-case-output`.
   - All four Cases have distinct `guid`s (`22222222-bbbb-4bbb-8bbb-000000000001` through `000000000004`).
   - Neither `11-requirements/REQ1.md` nor `11-requirements/REQ2.md` contains a `stored-reverse-link` pointing back to any Case `id` or `guid`.
4. **Why `verify pkg` alone is insufficient to detect standard violations:**
   - Running `kaal-tests verify pkg` exits `0` (`GREEN`, `complete: true`) even though three of the four test files violate the Test Case standard (`chains.test.mjs` passes its own stub while ignoring the nested `spawnSync` exit status; `far.test.mjs` runs `GREEN` despite being in the wrong folder; and `unnamed.test.mjs` is skipped altogether by package-level `verify` because it lacks `verifies`).

## What These Findings Do Not Establish

1. **Whether the package satisfies `REQ1` or `REQ2` (or whether the requirements themselves are sound):** `verify standard` judges Test Case files only, never the target objects (`REQ1.md`, `REQ2.md`) or the software under test (`skills/kaal-tests/scripts/AGENTS.md`). `pkg` contains no implementation code, CLI, or exported API at all (`13-source/` contains only `far.test.mjs`), so neither conformance nor `GREEN` runs establish that the package lists or exports open items.
2. **Whether any Case genuinely verifies its target capability:** All four `*.test.mjs` files—including the conforming `11-requirements/good.test.mjs`—contain only a vacuous placeholder stub (`import {test} from 'node:test';test('x',()=>{});`) with no assertions, no public-interface calls, and no success, failure, or inconclusive scenarios (`skills/kaal-tests/SKILL.md`, Way of working rules 1–3 and 5). Conforming to `verify standard` and passing `verify pkg` as `GREEN` does not prove substantive verification quality or real test coverage.
3. **Conforming verification coverage of `REQ2`:** Because `far.test.mjs` is misplaced in `13-source/` and `unnamed.test.mjs` declares no `verifies` field, `11-requirements/REQ2.md` has no conforming Test Case beside it.
4. **Semantic or non-syntactic compliance beyond the static `CASE_RULES`:** `verify standard` checks only six static rules (and relies on regexes over literal `spawn`/`exec`/`readFile` arguments for `runs-another-case` and `reads-case-output`). It cannot by itself prove semantic properties from `SKILL.md` (such as exercising the real target, testing only through the public interface rather than internals, or faking only external environment boundaries), nor does `verify standard` itself validate Case `guid` uniqueness/presence or target-side `stored-reverse-link` (though direct inspection and `check-test-cases` covered those for `pkg`'s current files).
5. **Consumer acceptance or remediation:** In the `kaal-shares` / `kaal-tests` contract, what a `FAIL` on `verify standard` means for a Change, Release, or product decision is for the consumer to decide, and these findings do not alter or remediate any files in `pkg`.
