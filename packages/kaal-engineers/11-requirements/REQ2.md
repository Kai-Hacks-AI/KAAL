---
id: REQ2
guid: 0583d686-2779-4b55-a15e-59aaf907d071
---

`kaal-engineers verify workflow FILE` judges a workflow file against the standard and returns a SHARES result: `PASS` when every rule holds, `FAIL` when a rule is broken (a required-capable row named from a matrix without a fixed-name aggregate row, no `identify` row stating a `decision` output, a verify or planned row not waiting for `prepare`, a verify or planned row without a `result` output), `UNKNOWN` when the file is missing, unreadable or not a workflow, `ERROR` (3) on wrong usage. Every FAIL names the row and the rule.

**Verified by:** Fixture workflows: one conforming (PASS, exit 0); one per broken rule (FAIL, exit 1, diagnostic names the row); a missing file (UNKNOWN, exit 2); no argument (exit 3). (`REQ2-verify-workflow.test.ts`).
