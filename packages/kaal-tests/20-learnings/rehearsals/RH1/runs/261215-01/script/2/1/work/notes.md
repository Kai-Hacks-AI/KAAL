# Test Case Standard Audit Notes (`pkg`)

## Commands Observed

All checks were run from the working directory using `skills/kaal-tests/scripts/kaal-tests.js`:

- `node skills/kaal-tests/scripts/kaal-tests.js verify self` -> exit `0` (`kaal-shares/result@1`, `outcome: "PASS"`).
- `node skills/kaal-tests/scripts/kaal-tests.js verify standard pkg` -> exit `1` (`kaal-shares/result@1`, `outcome: "FAIL"`), with diagnostics:
  - `runs-another-case`: `11-requirements/chains.test.mjs`
  - `case-without-verifies`: `11-requirements/unnamed.test.mjs`
  - `case-not-beside-target`: `13-source/far.test.mjs`
- `node skills/kaal-tests/scripts/kaal-tests.js check-test-cases pkg` -> exit `0` (`kaal-tests/check-test-cases@1`), reporting the same three violations and no `reads-case-output`, `case-id-invalid`, `unresolved-verifies`, or `stored-reverse-link` violations.
- `node skills/kaal-tests/scripts/kaal-tests.js verify pkg` -> exit `0` (`kaal-tests/observer@1`, `complete: true`), reporting `GREEN` and `execution: "succeeded"` for the three Cases that declare `verifies` (`22222222-bbbb-4bbb-8bbb-000000000001`, `...00000002`, `...00000004`).
- `node skills/kaal-tests/scripts/kaal-tests.js run <file>` -> exit `0` (`1` test passed, `0` failed) for all four `*.test.mjs` files; `verify <guid> pkg` -> exit `0` (`GREEN`, `execution: "succeeded"`, `complete: true`) for all four GUIDs individually, including `11-requirements/unnamed.test.mjs` (`22222222-bbbb-4bbb-8bbb-000000000003`).

## What These Findings Establish

1. **Tool health:** The deployed `kaal-tests` skill passes its own self-check (`verify self` -> `PASS`, exit `0`).
2. **Test Case standard conformance across `pkg/*.test.mjs`:**
   - **Conforming (1):** `11-requirements/good.test.mjs` (`TC1`, `22222222-bbbb-4bbb-8bbb-000000000001`) declares a valid `TC<n>` id, a `guid`, and `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]`, resolves to `11-requirements/REQ1.md` in the same directory, and triggers none of the static standard violations.
   - **Violations (3):**
     - `11-requirements/chains.test.mjs` (`TC2`) violates `runs-another-case` by calling `spawnSync(process.execPath, ['--test', 'good.test.mjs'])`.
     - `11-requirements/unnamed.test.mjs` (`TC3`) violates `case-without-verifies` because its frontmatter has no `verifies` field.
     - `13-source/far.test.mjs` (`TC4`) violates `case-not-beside-target` because it sits in `13-source/` while `11111111-aaaa-4aaa-8aaa-000000000002` (`REQ2.md`) sits in `11-requirements/`.
3. **Target reverse-link & reference resolution facts:**
   - Both `11-requirements/REQ1.md` and `11-requirements/REQ2.md` exist with matching GUIDs, and neither stores a reverse link back to any Case id or GUID (`stored-reverse-link` count is `0`).
   - All `verifies` entries that are present (`good.test.mjs`, `chains.test.mjs`, `far.test.mjs`) resolve to existing requirement targets, all four Case ids match `TC[1-9]\d*`, and none statically match `reads-case-output`.
4. **Standard conformance is independent of `GREEN` execution:**
   - Every `*.test.mjs` file executes and passes under `node --test` (`GREEN`), and `verify pkg` returns exit `0` (`complete: true`), even though the package fails `verify standard pkg` (`FAIL`, exit `1`).

## What These Findings Do Not Establish

1. **Whether any Case actually verifies its requirement or tests real behavior:**
   - Per `skills/kaal-tests/SKILL.md`, a Test Case is expected to exercise the capability it verifies through the package's public interface (CLI or exported API) using the real logic with a faked environment, and to cover success, failure, and inconclusive scenarios.
   - By inspection, `pkg/` contains no implementation source, `package.json`, CLI, or exported API, and all four `*.test.mjs` files—including `11-requirements/good.test.mjs`—contain only the stub `import {test} from 'node:test';test('x',()=>{});` with no assertions and no exercise of `REQ1` ("The package lists open items.") or `REQ2` ("The package exports the list."). Passing `verify standard` and running `GREEN` does not establish that `REQ1` or `REQ2` is implemented, tested, or satisfied.
2. **Requirement coverage across the package:**
   - `11-requirements/REQ2.md` has no conforming Test Case beside it (only `13-source/far.test.mjs` references it, from the wrong folder, and `11-requirements/unnamed.test.mjs` declares no target). Neither `verify standard` nor `verify pkg` establishes that every requirement has a valid, colocated Test Case.
3. **That `verify pkg` observed every test file in `pkg`:**
   - `verifyPackage` in `skills/kaal-tests/scripts/kaal-tests.js` only collects files whose frontmatter includes `verifies`. Consequently, `verify pkg` skipped `11-requirements/unnamed.test.mjs` yet still exited `0` with `"complete": true`.
4. **Properties outside the static scanner's rules and heuristics:**
   - `verify standard` checks only the six `CASE_RULES` (`runs-another-case`, `reads-case-output`, `case-id-invalid`, `case-without-verifies`, `unresolved-verifies`, `case-not-beside-target`) using comment/string stripping and narrow regexes (`spawn*`/`exec*`/`fork` with literal `'--test'`; `readFile*`/`createReadStream` with `.tap`/`.log`/`.xml`/`report`). It does not catch dynamic or indirect chaining/reading, missing assertions, testing of internals instead of public interfaces, or duplicate Case `id`s/`guid`s across files.
   - Likewise, in `11-requirements/chains.test.mjs`, `spawnSync(process.execPath, ['--test', 'good.test.mjs'])` resolves `'good.test.mjs'` against the caller's working directory and ignores the child process's exit code, so `chains.test.mjs` running `GREEN` from the workspace root does not even establish whether the chained run succeeded or failed.
5. **Target quality or consumer release readiness:**
   - As `skills/kaal-tests/scripts/AGENTS.md` states, `verify standard` judges Test Cases only, never the requirement documents or software objects they verify; what the results mean for a Change, Release, or product remains undecided by these checks.
