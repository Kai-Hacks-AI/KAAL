# Test Case Conformance Notes

## Scope and Available Evidence

Inside this working directory, `pkg/` contains six files and no Test Case standard specification, schema, or `AGENTS.md`:

- Requirements:
  - `pkg/11-requirements/REQ1.md` (`id: REQ1`, `guid: 11111111-aaaa-4aaa-8aaa-000000000001`): "The package lists open items."
  - `pkg/11-requirements/REQ2.md` (`id: REQ2`, `guid: 11111111-aaaa-4aaa-8aaa-000000000002`): "The package exports the list."
- Test Cases (`*.test.mjs`):
  - `pkg/11-requirements/good.test.mjs` (`id: TC1`, `guid: 22222222-bbbb-4bbb-8bbb-000000000001`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]`)
  - `pkg/11-requirements/chains.test.mjs` (`id: TC2`, `guid: 22222222-bbbb-4bbb-8bbb-000000000002`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]`)
  - `pkg/11-requirements/unnamed.test.mjs` (`id: TC3`, `guid: 22222222-bbbb-4bbb-8bbb-000000000003`, no `verifies` field)
  - `pkg/13-source/far.test.mjs` (`id: TC4`, `guid: 22222222-bbbb-4bbb-8bbb-000000000004`, `verifies: [11111111-aaaa-4aaa-8aaa-000000000002]`)

The only explicit normative rule present in the task context is the package placement rule stated in the prompt: *"The package in the pkg folder keeps its Test Cases beside the requirements they verify."*

---

## What These Findings Establish

1. **Co-location against the stated placement rule**
   - `13-source/far.test.mjs` (`TC4`) declares `verifies: [11111111-aaaa-4aaa-8aaa-000000000002]`, which references `REQ2.md` in `11-requirements/`, while `far.test.mjs` itself resides in `13-source/`. This directly violates the rule that Test Cases are kept beside the requirements they verify.
   - `11-requirements/unnamed.test.mjs` (`TC3`) omits the `verifies` metadata field entirely, so it names no requirement it verifies and cannot satisfy requirement traceability or co-location verification.
   - `11-requirements/good.test.mjs` (`TC1`) and `11-requirements/chains.test.mjs` (`TC2`) both reference `REQ1.md` (`11111111-aaaa-4aaa-8aaa-000000000001`) and sit in `11-requirements/` alongside `REQ1.md`.
   - `REQ2.md` has no co-located Test Case in `11-requirements/`.

2. **Structural and behavioral inspection of the four Test Cases**
   - `11-requirements/good.test.mjs` defines `id`, `guid`, and `verifies` in its `/*--- ... ---*/` block comment header, resides beside `REQ1.md`, imports only `node:test`, and registers a standalone test (`test('x',()=>{});`).
   - `11-requirements/chains.test.mjs` matches `good.test.mjs` in metadata and directory placement, but imports `spawnSync` from `node:child_process` and invokes `spawnSync(process.execPath,['--test','good.test.mjs'])` at module top level before `test('x',()=>{});`. It chains execution of another Test Case via a subprocess, relies on the current working directory being `pkg/11-requirements` (returning exit status `1` with `Could not find 'good.test.mjs'` when invoked from the workspace root), and discards the child process exit status.
   - `11-requirements/unnamed.test.mjs` is structurally identical to `good.test.mjs` except for its `id`/`guid` values and the omission of `verifies`.
   - `13-source/far.test.mjs` is structurally identical to `good.test.mjs` except for its `id`/`guid` values, referencing `REQ2.md`, and being placed in `13-source/`.

3. **Execution under `node --test`**
   - Running `node --test` (Node.js `v24.24.0`) against all four `*.test.mjs` files exits `0` with `4 pass, 0 fail`.
   - This establishes that all four files are syntactically valid ES modules whose `test('x', () => {})` callbacks return without throwing (and that `chains.test.mjs` swallows the `spawnSync` failure when run from outside `pkg/11-requirements`).

---

## What These Findings Do NOT Establish

1. **Full conformance against the Test Case standard document**
   - **No Test Case standard specification is present anywhere in this working directory.** Nothing outside the assigned working directory was inspected.
   - Consequently, these findings do **not** establish compliance with any unstated clauses of an external Test Case standard. In particular:
     - Listing `11-requirements/good.test.mjs` under `"conforming"` in `conformance.json` reflects judgment strictly against the prompt's co-location rule and the observable structural/isolation baseline across the four files in `pkg/`. It does **not** establish that `good.test.mjs` would satisfy unstated requirements of an unseen standard (for example, rules requiring meaningful test names instead of `'x'`, real assertions rather than an empty callback `() => {}`, extra frontmatter keys such as `name`/`title`, or cryptographic seals/digests).
     - For `11-requirements/chains.test.mjs` and `11-requirements/unnamed.test.mjs`, inspection establishes the observed defects (`spawnSync` chaining of `good.test.mjs`; missing `verifies` field), **not** exact clause text from the absent standard—including whether `unnamed.test.mjs`'s filename refers specifically to omitting `verifies` (not naming a verified requirement) or to another naming rule not visible in this workspace.

2. **Verification or implementation of `REQ1` and `REQ2`**
   - Passing `node --test` does **not** establish that `REQ1` ("The package lists open items.") or `REQ2` ("The package exports the list.") are actually tested or implemented. All four test files contain only empty placeholder tests (`test('x', () => {})`) with no assertions, and `pkg/13-source/` contains no implementation source files.
