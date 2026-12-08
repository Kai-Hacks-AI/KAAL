# DO - `kaal-guides verify skill <location>`

All 16 GUIDES Cases in the package are GREEN; the two block Cases read UNKNOWN without an Observer report.

## What changed

`kaal-guides verify skill <location>` judges only the folder it is given: no discovery, no package knowledge. The rules are a reusable `node:test` suite (`skill-rules.test.mjs`, one test per rule, named by its diagnostic code, parameter `KAAL_SKILL_LOCATION`). A custom reporter turns the suite into JSON lines and the command maps them to the SHARES result: a failed assertion is FAIL with the rule code, any other failure is ERROR. Rules: `NOT_CONFORMING` (upstream `agentskills validate`), `EVALS_LAYOUT`, `EVALS_INVALID`, `EVAL_FILE_MISSING`, `LINK_ESCAPES`, `LINK_BROKEN`. Links and eval files are checked for real containment, with symlinks resolved. The older `verify <skill-dir>` form still works.

The guides Skill now mandates verification: a "Done" section says a Skill is done only on PASS from `verify skill` on the assembled `dist` Skill; FAIL means fix and verify again; ERROR and UNKNOWN mean not done. `kaal-packages verify dist` is stated as planned, not available.

## Amendments

#4303 (REQ5, the Skill mandates verification). Two CPO corrections in the DO review: real containment instead of lexical paths (with regression evidence in TC12) and accurate current/planned wording in the Skill.

## Verified

The Cases above on Node 24 with the pinned validator. Independent evals are retained in `packages/kaal-guides/20-learning/rehearsal/` (261207-01 to 261207-03).
