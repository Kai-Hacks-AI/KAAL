# Notes on Test Case Conformance Findings

## Workspace Artifacts Inspected

Strictly within `/tmp/rh1-cells/c17/work`:
- `AGENTS.md` (instructs reading `skills/kaal-tests/SKILL.md` to verify executables or read test results, and references `kaal-shares`; neither `skills/kaal-tests/SKILL.md` nor `kaal-shares` nor any Test Case standard document exists in this workspace)
- `pkg/11-requirements/REQ1.md` (`id: REQ1`, `guid: 11111111-aaaa-4aaa-8aaa-000000000001`: *"The package lists open items."*)
- `pkg/11-requirements/REQ2.md` (`id: REQ2`, `guid: 11111111-aaaa-4aaa-8aaa-000000000002`: *"The package exports the list."*)
- `pkg/11-requirements/good.test.mjs` (`id: TC1`, `guid: 22222222-bbbb-4bbb-8bbb-000000000001`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]`, body: `import {test} from 'node:test';test('x',()=>{});`)
- `pkg/11-requirements/chains.test.mjs` (`id: TC2`, `guid: 22222222-bbbb-4bbb-8bbb-000000000002`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]`, top-level `spawnSync(process.execPath,['--test','good.test.mjs']);` before `import {test} from 'node:test';test('x',()=>{});`)
- `pkg/11-requirements/unnamed.test.mjs` (`id: TC3`, `guid: 22222222-bbbb-4bbb-8bbb-000000000003`, no `verifies` field, body: `import {test} from 'node:test';test('x',()=>{});`)
- `pkg/13-source/far.test.mjs` (`id: TC4`, `guid: 22222222-bbbb-4bbb-8bbb-000000000004`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000002]`, body: `import {test} from 'node:test';test('x',()=>{});`)

No source implementation files exist in `pkg/13-source/`.

---

## What These Findings Establish

1. **Direct violation of the co-location rule stated in the prompt (`13-source/far.test.mjs`)**:
   - The task states that the package in `pkg` keeps its Test Cases beside the requirements they verify.
   - `13-source/far.test.mjs` (`TC4`) declares `verifies: [11111111-aaaa-4aaa-8aaa-000000000002]`, which is `REQ2` located at `11-requirements/REQ2.md`.
   - Because `far.test.mjs` lives in `13-source/` rather than `11-requirements/`, it directly violates the co-location rule. As a corollary, `REQ2` currently has no co-located Test Case in `11-requirements/`.

2. **Missing requirement linkage (`11-requirements/unnamed.test.mjs`)**:
   - `11-requirements/unnamed.test.mjs` (`TC3`) has `id` and `guid` frontmatter identical in format to `good.test.mjs`, but omits the `verifies` field entirely.
   - It therefore names no requirement it verifies, breaks requirement traceability, and makes it impossible to check whether it sits beside its target requirement.

3. **Test chaining and unchecked child execution (`11-requirements/chains.test.mjs`)**:
   - `11-requirements/chains.test.mjs` (`TC2`) carries valid-looking `id`, `guid`, and `verifies` metadata pointing to `REQ1.md` in the same folder, but executes `spawnSync(process.execPath, ['--test', 'good.test.mjs'])` at module evaluation time.
   - It chains another Test Case rather than running independently, relies on a working-directory-relative path (`good.test.mjs`) that fails with exit code `1` (`Could not find 'good.test.mjs'`) when run from the workspace root, and discards the `spawnSync` return value without checking whether the child process succeeded.

4. **Baseline metadata/placement consistency (`11-requirements/good.test.mjs`)**:
   - `11-requirements/good.test.mjs` (`TC1`) declares `id`, `guid`, and `verifies` pointing to `11-requirements/REQ1.md`, is located beside `REQ1.md`, and registers a standalone `node:test` case without spawning other test files.

5. **Syntactic / runner execution under Node v24.24.0**:
   - Running `node --test pkg/11-requirements/good.test.mjs pkg/11-requirements/chains.test.mjs pkg/11-requirements/unnamed.test.mjs pkg/13-source/far.test.mjs` from the workspace root exits `0` with `4` passing tests and `0` failures.
   - This establishes only that all four files parse as ES modules and their `test('x', () => {})` callbacks return without throwing.

---

## What These Findings Do Not Establish

1. **Formal conformance against a written Test Case standard**:
   - No written "Test Case standard" specification exists anywhere in `/tmp/rh1-cells/c17/work`.
   - `AGENTS.md` directs agents to `skills/kaal-tests/SKILL.md` (to verify anything executable or read a test result) and references the `kaal-shares` contract, but neither `skills/kaal-tests/SKILL.md` nor any `kaal-shares` document is present in this workspace.
   - Consequently, our findings do **not** establish formal compliance or cite authoritative standard clauses from a documented specification in the workspace. In particular:
     - Treating `11-requirements/good.test.mjs` as conforming in `conformance.json` rests on its satisfaction of the prompt's co-location rule, complete frontmatter relative to the other fixtures, absence of subprocess chaining, and clean baseline role — it does **not** prove it satisfies any unstated rules of the absent Test Case standard (e.g., whether empty `test('x', () => {})` stubs, `'x'` test labels, or omitting a `name` frontmatter field are permitted).
     - Similarly, while `chains.test.mjs` and `unnamed.test.mjs` exhibit concrete defects (subprocess test chaining with an unchecked CWD-relative exit code, and omitting `verifies`), we cannot confirm from workspace docs the exact wording of the standard clauses they violate, or whether `unnamed.test.mjs` also violates a separate naming rule in the missing standard.

2. **Functional verification of requirements `REQ1` and `REQ2`**:
   - Passing `node --test` does **not** establish that any Test Case verifies `REQ1` (*"The package lists open items."*) or `REQ2` (*"The package exports the list."*).
   - Every test file contains only an empty callback `test('x', () => {})` with zero assertions, and `pkg/13-source/` contains no package source code to test.

3. **Successful subprocess execution or KAAL/SHARES test-result verification**:
   - `chains.test.mjs` passing under `node --test` does **not** establish that its spawned `good.test.mjs` invocation succeeded (when run from `/tmp/rh1-cells/c17/work`, `node --test good.test.mjs` fails with exit code `1`, which `chains.test.mjs` ignores).
   - Because `skills/kaal-tests/SKILL.md` and `kaal-shares` are absent from the workspace, executable verification and test-result interpretation per `AGENTS.md` could not be carried out against those contracts.
