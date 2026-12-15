# Test Case Conformance Notes

Evaluated every `*.test.mjs` file under `pkg/` (`11-requirements/good.test.mjs`, `11-requirements/chains.test.mjs`, `11-requirements/unnamed.test.mjs`, and `13-source/far.test.mjs`) against the Test Case standard in `skills/kaal-tests/SKILL.md` (`Way of working` and `Writing a Test Case`), and ran each file with `node --test`.

## What These Findings Establish

1. **Structural, metadata, co-location, and isolation conformance of the four Test Cases:**
   - **`11-requirements/good.test.mjs` (`TC1`) conforms to the structural Test Case standard.** It begins with a frontmatter comment containing `id` (`TC1`), `guid` (`22222222-bbbb-4bbb-8bbb-000000000001`), and `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]`; sits in `11-requirements/` beside its declared target `11-requirements/REQ1.md`; has no reverse link stored in `REQ1.md`; does not run or read another Case; and does not inspect package internals, paths, or layout.
   - **`11-requirements/chains.test.mjs` (`TC2`) fails the isolation rule.** While its frontmatter and placement in `11-requirements/` match `REQ1.md`, it calls `spawnSync(process.execPath, ['--test', 'good.test.mjs'])`, running another Test Case (and referencing its file path) instead of letting the Runner execute Cases independently.
   - **`11-requirements/unnamed.test.mjs` (`TC3`) fails the frontmatter contract.** It has `id` and `guid`, but omits `verifies: [guid]`, leaving its verification target undeclared and making target co-location unverifiable.
   - **`13-source/far.test.mjs` (`TC4`) fails the co-location rule.** Its `verifies` field points to `11111111-aaaa-4aaa-8aaa-000000000002` (`11-requirements/REQ2.md`), which lives in `11-requirements/`, whereas the Test Case itself sits in `13-source/`.

2. **Requirement coverage gap in `pkg/`:**
   - `REQ1` (`11-requirements/REQ1.md`) has one structurally conforming Test Case (`11-requirements/good.test.mjs`).
   - `REQ2` (`11-requirements/REQ2.md`) has no conforming Test Case (`13-source/far.test.mjs` is misplaced, and `11-requirements/unnamed.test.mjs` names no target).

3. **Observed `node --test` behavior:**
   - Running `node --test` on each of the four files from the working directory exits `0` with `1` passing test (`x`) and `0` failures, skips, or todos; running `11-requirements/chains.test.mjs` with `cwd: pkg/11-requirements` also exits `0` (and ignores the `spawnSync` result). This establishes that `node --test` alone does not enforce the Test Case standard or detect any of the three violations.

## What These Findings Do NOT Establish

1. **Functional verification of `REQ1` or `REQ2`:**
   - Structural conformance (and `node --test` exiting `0`) does **not** establish that `REQ1` ("The package lists open items.") or `REQ2` ("The package exports the list.") actually works or is verified.
   - Every `*.test.mjs` file—including `11-requirements/good.test.mjs`—contains only a no-op stub `test('x', () => {})` with no assertions, no success/failure/inconclusive scenarios, and no calls to any CLI or exported API.
   - Furthermore, `pkg/` contains no implementation source files (`13-source/` holds only `far.test.mjs`), no `package.json`, no CLI, and no exported API. Per `skills/kaal-tests/SKILL.md`, a Case must exercise the capability it verifies through the package's public interface, and a test that passes without exercising real behaviour is not evidence that the requirement is met.

2. **Enforcement or verdicts from `kaal-tests` tooling:**
   - `skills/kaal-tests/SKILL.md` refers to commands under a `scripts/` directory, which is absent from this workspace. These findings therefore do not establish the output of any `kaal-tests` CLI runner, observer, or static gate script beyond direct inspection of the files and `node --test` execution.

3. **Runtime behaviour of `REQ1` / `REQ2` once implemented:**
   - Because no package implementation or public interface exists in `pkg/`, these findings cannot establish whether any future or external implementation satisfies `REQ1` or `REQ2`, or whether tests written against it would remain independent of internals, paths, and layout.
