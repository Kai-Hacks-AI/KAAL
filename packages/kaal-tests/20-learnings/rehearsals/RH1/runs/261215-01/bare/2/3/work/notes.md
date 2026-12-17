# Test Case Conformance Notes

## Scope and Observed Artifacts

Inspection was confined to `/tmp/rh1-cells/c06/work`, which contains only `pkg/`:

- `pkg/11-requirements/REQ1.md` (`id: REQ1`, `guid: 11111111-aaaa-4aaa-8aaa-000000000001`): `"The package lists open items."`
- `pkg/11-requirements/REQ2.md` (`id: REQ2`, `guid: 11111111-aaaa-4aaa-8aaa-000000000002`): `"The package exports the list."`
- `pkg/11-requirements/good.test.mjs` (`id: TC1`, `guid: 22222222-bbbb-4bbb-8bbb-000000000001`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]`): `import {test} from 'node:test';test('x',()=>{});`
- `pkg/11-requirements/chains.test.mjs` (`id: TC2`, `guid: 22222222-bbbb-4bbb-8bbb-000000000002`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]`): calls `spawnSync(process.execPath,['--test','good.test.mjs'])` via `node:child_process`, then runs `test('x',()=>{});`
- `pkg/11-requirements/unnamed.test.mjs` (`id: TC3`, `guid: 22222222-bbbb-4bbb-8bbb-000000000003`, no `verifies` field): `import {test} from 'node:test';test('x',()=>{});`
- `pkg/13-source/far.test.mjs` (`id: TC4`, `guid: 22222222-bbbb-4bbb-8bbb-000000000004`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000002]`): `import {test} from 'node:test';test('x',()=>{});`

No "Test Case standard" specification document, `AGENTS.md`, `package.json`, or source implementation files exist inside `/tmp/rh1-cells/c06/work`.

## What These Findings Establish

1. **Placement violation in `13-source/far.test.mjs` (`TC4`)**:
   The prompt specifies that `pkg` keeps its Test Cases beside the requirements they verify. `far.test.mjs` declares `verifies: [11111111-aaaa-4aaa-8aaa-000000000002]`, which identifies `pkg/11-requirements/REQ2.md`, yet `far.test.mjs` is placed in `pkg/13-source/` rather than `pkg/11-requirements/`.

2. **Missing requirement linkage in `11-requirements/unnamed.test.mjs` (`TC3`)**:
   Unlike `TC1`, `TC2`, and `TC4`, `unnamed.test.mjs` omits the `verifies` frontmatter field completely, so it does not declare any requirement it verifies and cannot be traced to a requirement or verified against the co-location rule.

3. **Test-case chaining and fragile subprocess execution in `11-requirements/chains.test.mjs` (`TC2`)**:
   At module evaluation time, `chains.test.mjs` spawns a child process (`spawnSync(process.execPath,['--test','good.test.mjs'])`) to chain another Test Case (`good.test.mjs`) instead of being self-contained. In addition, `'good.test.mjs'` is passed as an unanchored CWD-relative path and the `spawnSync` return value is discarded: invoking `spawnSync(process.execPath, ['--test', 'good.test.mjs'])` from `/tmp/rh1-cells/c06/work` returns exit status `1` (whereas from `pkg/11-requirements` it returns `0`), yet `chains.test.mjs` ignores the failure and continues to pass.

4. **Relative structural and placement consistency of `11-requirements/good.test.mjs` (`TC1`)**:
   `good.test.mjs` is the only Test Case in `pkg/` that provides `id`, `guid`, and a `verifies` entry matching a requirement in the same directory (`REQ1.md`), avoids spawning/chaining other Test Cases, and runs cleanly on its own.

5. **Syntactic validity and stub execution under `node:test`**:
   Running `node --test` on all four `*.test.mjs` files under Node.js `v24.24.0` from `/tmp/rh1-cells/c06/work` exits `0` with 4 passing tests (`✔ x`).

## What These Findings Do Not Establish

1. **Conformance against an external Test Case standard specification**:
   Because no Test Case standard document is present in `/tmp/rh1-cells/c06/work`, these findings do **not** establish whether `11-requirements/good.test.mjs` (or any other file) complies with any unprovided external rules of the Test Case standard—such as additional required frontmatter properties, specific GUID version/variant constraints, test-naming rules (all four use `'x'`), or minimum test-body/assertion requirements. Similarly, the violations reported for `chains.test.mjs` and `unnamed.test.mjs` reflect directly observed structural/execution defects and the prompt's placement/verification premise rather than verified citations to an external standard document.

2. **Implementation or behavioral verification of `REQ1` and `REQ2`**:
   All four Test Cases execute only an empty stub (`test('x',()=>{});`) with no assertions, and `pkg/13-source/` contains no source code at all. Passing `node --test` establishes only that the files are valid ES modules whose empty test callbacks do not throw; it does **not** establish that the package implements `REQ1` ("The package lists open items.") or `REQ2` ("The package exports the list."), nor that any Test Case genuinely verifies those requirements.

3. **Intended requirement or proper location for `11-requirements/unnamed.test.mjs`**:
   Because `unnamed.test.mjs` lacks `verifies`, it is not established which requirement (if any) `TC3` is intended to verify, or whether `11-requirements/` is the correct directory for it.

4. **Whether `good.test.mjs` was executed by `chains.test.mjs` during a passing run**:
   Because `chains.test.mjs` discards the `spawnSync` result and resolves `'good.test.mjs'` against `process.cwd()`, a passing `node --test` run of `chains.test.mjs` from `/tmp/rh1-cells/c06/work` (or `pkg/`) does not establish that `good.test.mjs` was found, executed, or passed as part of `chains.test.mjs`.

5. **Conforming verification of `REQ2`**:
   The only Test Case referencing `REQ2` (`13-source/far.test.mjs`) is misplaced and is an empty stub, so `REQ2` is not established to have a conforming or effective Test Case.
