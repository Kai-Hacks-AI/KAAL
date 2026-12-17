# Findings and Epistemic Scope

## Workspace Inventory and Available Authority

Inspection of `/tmp/rh1-cells/c16/work` found:

- `AGENTS.md`, which instructs agents to read `skills/kaal-tests/SKILL.md` before verifying anything executable or reading a test result, and states that exit codes and help follow the `kaal-shares` contract.
- `pkg/11-requirements/REQ1.md` (`id: REQ1`, `guid: 11111111-aaaa-4aaa-8aaa-000000000001`: "The package lists open items.") and `pkg/11-requirements/REQ2.md` (`id: REQ2`, `guid: 11111111-aaaa-4aaa-8aaa-000000000002`: "The package exports the list.").
- Four Test Case files under `pkg/`: `11-requirements/good.test.mjs`, `11-requirements/chains.test.mjs`, `11-requirements/unnamed.test.mjs`, and `13-source/far.test.mjs`.

Absent from the working directory:

- `skills/kaal-tests/SKILL.md` (referenced by `AGENTS.md`).
- Any specification of the `kaal-shares` contract or a written "Test Case standard" document.
- Any source implementation files in `pkg/13-source/` or elsewhere in `pkg/`.

The only explicit normative Test Case rule provided in the workspace or task instructions is the prompt's statement: *"The package in the pkg folder keeps its Test Cases beside the requirements they verify."*

## What These Findings Establish

1. **Direct colocation violation (`13-source/far.test.mjs`):** `TC4` declares `verifies: [11111111-aaaa-4aaa-8aaa-000000000002]` (the GUID of `11-requirements/REQ2.md`), but resides in `13-source/` instead of `11-requirements/`. This directly violates the stated rule that Test Cases sit beside the requirements they verify.
2. **Missing requirement linkage (`11-requirements/unnamed.test.mjs`):** Unlike `good.test.mjs`, `chains.test.mjs`, and `far.test.mjs`, `TC3` omits the `verifies` field from its `/*--- ... ---*/` frontmatter. It identifies no target requirement, provides no traceability, and makes it impossible to verify whether it sits beside the requirement(s) it verifies.
3. **Test chaining and cwd coupling (`11-requirements/chains.test.mjs`):** While `TC2` sits in `11-requirements/` and declares `verifies` for `REQ1.md`, its module body imports `spawnSync` from `node:child_process` and executes `spawnSync(process.execPath, ['--test', 'good.test.mjs'])` at top level before registering its own test. It chains another Test Case file rather than operating standalone, relies on `process.cwd()` being `pkg/11-requirements`, and ignores the spawned child's exit status.
4. **Visible structural consistency (`11-requirements/good.test.mjs`):** `TC1` sits in `11-requirements/` beside `REQ1.md`, declares `id`, `guid`, and `verifies: [11111111-aaaa-4aaa-8aaa-000000000001]` matching `REQ1.md`, uses `node:test`, and does not invoke other test files.
5. **Stub-only test bodies and missing coverage:** All four `*.test.mjs` files contain the identical placeholder test `import {test} from 'node:test';test('x',()=>{});`. Moreover, `REQ2.md` has no colocated Test Case at all.

## What These Findings Do Not Establish

1. **Full conformance against a written Test Case standard:** Because no "Test Case standard" specification (nor `skills/kaal-tests/SKILL.md` or `kaal-shares`) is present in this working directory, static inspection cannot establish that `11-requirements/good.test.mjs` satisfies unstated requirements of that standard (for instance, any required frontmatter fields beyond `id`/`guid`/`verifies`, descriptive test titles or assertions, or `kaal-shares` help/exit behavior). Similarly, while `13-source/far.test.mjs` violates the rule explicitly stated in the prompt, flagging `11-requirements/chains.test.mjs` and `11-requirements/unnamed.test.mjs` in `conformance.json` rests on observed structural/code defects and the prompt's requirement-verification framing rather than citing a written standard document inside the workspace.
2. **Executable verification or test pass/fail status:** `AGENTS.md` requires reading `skills/kaal-tests/SKILL.md` to verify anything executable or read a test result, and `skills/kaal-tests/SKILL.md` is missing from this working directory. Accordingly, runtime execution, test pass/fail results, and `kaal-shares` contract compliance were not verified and are not established.
3. **Implementation or functional verification of `REQ1` and `REQ2`:** Because every Test Case runs only an empty no-op `test('x',()=>{});` and `pkg/` contains no implementation code, nothing in these findings establishes that the package actually lists open items (`REQ1`) or exports the list (`REQ2`).
