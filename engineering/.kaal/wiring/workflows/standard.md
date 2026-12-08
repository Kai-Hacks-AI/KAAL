---
id: STD1
guid: 5e0a19e5-6504-465a-8994-3b9291d03d45
---

# Engineering workflow standard

Owned by Engineering. It binds every KAAL workflow (`kaal-*.yml` beside this file), whatever package it judges. A workflow's DO refers to it and does not restate it.

1. **Fixed names.** A row that may be required has a fixed name written in the workflow, never taken from a matrix. A job skipped before its matrix is expanded keeps the unexpanded name, and a required check could then never be reported. A matrix whose members are not known beforehand keeps dynamic names and is never itself required; what a ruleset may require is a fixed-name aggregate row that waits for every member and fails when any member failed, was cancelled, reported missing or incomplete evidence, or did not run when it should have. Identify success never substitutes for verification, and a stated empty matrix is told apart from a verification that did not happen.
2. **Identify states its decision.** Every `identify` row writes a job summary in words (whether the package changed and why, the matched files or, when nothing matched, the watched paths, and a table of every row with runs or skipped and the reason) and a job output `decision` holding JSON `{changed, files, watched, rows: [{name, runs, reason}]}`, with the row names exactly as the jobs are named.
3. **Prepare and verify state their result.** Every `prepare` and `verify` row writes a job summary and a job output `result` holding JSON `{row, outcome, counts, failed, os, artifact}`. `prepare` states what it packed (package, version, tarball digest, files). `verify` states PASS, FAIL, UNKNOWN or ERROR, the counts, the Cases that did not pass, the operating system and the digest (or head commit) of the artifact it ran against.
4. **One value for both readers.** The summary is written from the same value as the output, so they cannot disagree. A row that cannot state its outcome fails.
5. **Positive evidence.** A pass is positive and complete evidence, never the absence of a failure: a missing summary, no test run, or any failed, cancelled, skipped or TODO test is not a pass.

6. **Bounded transitional exception: installed self tests.** Until `kaal-hosts verify self` reports Case counts and the Cases that did not pass in a form on main, the installed rows of the KAAL hosts workflow (`verify OS (...)`, `verify GitHub (fake)`) state `counts: null` and `failed: null`, with `evidence` saying they are unavailable. Unavailable is never represented as zero or as an empty list. The exception is removed by the Change that adopts the supplier's report, and covers no other row or workflow.
7. **A runner exit is evidence.** Complete passing counts with a nonzero exit of the runner are never a pass.
8. **Solution Cases and change Cases are judged in separate rows, by folder.** A package declares `test:source` (everything except `gaps/` and `blocks/` folders) and `test:changes` (those folders). `verify X` runs `test:source` and is strict (item 5), so it may be required. `verify X changes` is a fixed-name, non-required row that runs `test:changes` and reports, per Change folder, the Cases that passed, failed, were skipped or are TODO (`changes: [{change, tests, pass, fail, skipped, todo}]`). It is green when it ran and reported, states PASS, FAIL or UNKNOWN truthfully, and fails only with ERROR; a package without `test:changes` gives UNKNOWN. Reporting is not verification: the Change Cases are judged at promotion.

The wording of a summary is not specified; its facts are.
