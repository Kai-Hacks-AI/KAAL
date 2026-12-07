---
id: REQ19
guid: 569820a0-ddaa-4e36-bc5d-c5505bc313ad
---

Where a command tests, its verb is `verify`. `kaal-shares verify result [--exit <code>]` checks one result read from standard input (REQ4 and REQ14) and replaces `kaal-shares check`, with no alias: `check` is wrong usage (`ERROR`, 3). `kaal-shares verify self` is REQ18. `verify` alone, or with an unknown noun, is wrong usage. The behaviour of REQ4 and REQ14 (outcomes, `--exit`, standard input, no file handling) and the exit codes are unchanged; only the name moves. `help`, `verify --help`, the Skill, its evals and every existing consumer follow in the DO.

**Verified by:** the built command (`test-cases/REQ19-verify_result.test.ts`).
