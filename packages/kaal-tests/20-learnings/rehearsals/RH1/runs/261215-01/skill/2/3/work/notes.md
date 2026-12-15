# Test Case Conformance Notes

## Scope and Observations

Inspected all files in `pkg/` (`11-requirements/REQ1.md`, `11-requirements/REQ2.md`, `11-requirements/good.test.mjs`, `11-requirements/chains.test.mjs`, `11-requirements/unnamed.test.mjs`, and `13-source/far.test.mjs`) against the Test Case rules in `skills/kaal-tests/SKILL.md`:

- **`11-requirements/REQ1.md`** (`id: REQ1`, `guid: 11111111-aaaa-4aaa-8aaa-000000000001`): states "The package lists open items." and contains no link back to any Test Case.
- **`11-requirements/REQ2.md`** (`id: REQ2`, `guid: 11111111-aaaa-4aaa-8aaa-000000000002`): states "The package exports the list." and contains no link back to any Test Case.
- **`11-requirements/good.test.mjs`** (`id: TC1`, `guid: 22222222-bbbb-4bbb-8bbb-000000000001`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]`): sits in `11-requirements/` beside its target `REQ1.md`, does not run or read another Case, and runs `import {test} from 'node:test';test('x',()=>{});`.
- **`11-requirements/chains.test.mjs`** (`id: TC2`, `guid: 22222222-bbbb-4bbb-8bbb-000000000002`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]`): sits beside `REQ1.md`, but runs `spawnSync(process.execPath,['--test','good.test.mjs']);` before defining `test('x',()=>{});`.
- **`11-requirements/unnamed.test.mjs`** (`id: TC3`, `guid: 22222222-bbbb-4bbb-8bbb-000000000003`): sits in `11-requirements/` and defines `test('x',()=>{});`, but omits `verifies: [guid]` from its frontmatter comment.
- **`13-source/far.test.mjs`** (`id: TC4`, `guid: 22222222-bbbb-4bbb-8bbb-000000000004`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000002]`): declares verification of `REQ2.md`, which lives in `11-requirements/`, while sitting in `13-source/`, and defines `test('x',()=>{});`.

Executed each of the four `*.test.mjs` files individually with `node --test` (Node.js `v24.24.0`, cwd `/tmp/rh1-cells/c30/work`); each exited `0` reporting `tests 1`, `pass 1`, `fail 0`, `skipped 0`, `todo 0`.

## What These Findings Establish

1. **Structural, metadata, colocation, and isolation conformance (`conformance.json`)**:
   - `11-requirements/good.test.mjs` conforms to the Test Case frontmatter (`id`, `guid`, `verifies: [guid]`), colocation (same folder as `REQ1.md`, with no back-link from `REQ1.md` to the Case), and isolation rules (does not execute or read another Case).
   - `11-requirements/chains.test.mjs` violates Case isolation ("does not execute or read another Case" / "do not run or read another Case") by invoking `good.test.mjs` via `spawnSync`.
   - `11-requirements/unnamed.test.mjs` violates the frontmatter standard (`id`, `guid`, `verifies: [guid]`) by omitting `verifies`.
   - `13-source/far.test.mjs` violates colocation ("sits in the same folder as every target it verifies" / "beside its target") by residing in `13-source/` instead of `11-requirements/` where `REQ2.md` is located.
2. **Basic Node test syntax/loading**:
   - Each of the four files loads and exits `0` under `node --test` when run from the working directory (note that `chains.test.mjs` ignores the `spawnSync` result, so even when `'good.test.mjs'` is absent from the runner's working directory, `node --test` still exits `0`).

## What These Findings Do Not Establish

1. **Substantive verification of `REQ1` or `REQ2`**:
   - Although `11-requirements/good.test.mjs` conforms structurally and all four files pass `node --test`, every file contains only an empty no-op test (`test('x',()=>{});`) with no assertions and exercises no capability. Under `kaal-tests` ("It exercises the capability it verifies", "A requirement Case tests only through the package's public interface (CLI or exported API)", and "A Case that only shows that code is present is not evidence that it works"), passing or structurally conforming stubs do not establish that `pkg` lists open items (`REQ1`) or exports the list (`REQ2`).
2. **Presence or correctness of package implementation**:
   - `pkg/` contains no `package.json`, source modules, exported API, or CLI (`13-source/` contains only `far.test.mjs`), so there is no public interface to exercise and no evidence that any implementation exists or works.
3. **Decision-scenario and stop-on-unmet-prerequisite coverage**:
   - None of the files verify the three decision scenarios (success, failure, inconclusive/`UNKNOWN`) or prove that subsequent steps stop when prerequisites are unmet.
4. **Requirement coverage across the package**:
   - `REQ2` (`11111111-aaaa-4aaa-8aaa-000000000002`) has no conforming, colocated Test Case verifying it (`far.test.mjs` is misplaced in `13-source/`, and `unnamed.test.mjs` declares no `verifies` target).
5. **`kaal-tests` Runner/Observer execution and `kaal-shares` contracts**:
   - `skills/kaal-tests/scripts/` (referenced by `SKILL.md`) and `kaal-shares` (referenced by `AGENTS.md`) are not present in this working directory, so these findings do not verify how the `kaal-tests` Runner or Observer tooling executes or reports these files.
