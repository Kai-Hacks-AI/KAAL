# PLAN - kaal-tests observes an eval for REVIEWS

## Why

REVIEWS runs an eval setup as a review on a PR and owns running it: the arms, the scrubbed environment, the configuration and the report (see its PLAN). It needs something that **observes** each row of an arm's report against the key frozen in the run record, and that does the same for a package's own Cases. That observing is TESTS' job. This Change gives it, and nothing else. It replaces the held draft of a whole PR-driven setup: running, judging and wiring are not here.

## Responsibility

- **TESTS observes:** each key row as GREEN, RED or UNKNOWN. Nothing more.
- **REVIEWS runs:** it starts the arms, supplies the report and the run record, and reports. It imports nothing from TESTS; the observation JSON is the contract.
- **CONTROLS judges** and **GUARDS wires**: neither is TESTS' concern, and this Change states no block on them. They are REVIEWS' needs.
- **Arm P** (a package's own Cases) needs nothing new here. It is the observation C1 makes (REQ7, REQ9).

## What this Change contains

- **REQ11:** given the key frozen in a run record and an arm's report, TESTS observes each key row as GREEN when the report matches the key (outcome and completeness), RED when it differs, and UNKNOWN when the row is missing from the report.
- **REQ12:** the observation names the arm, agent, model, runtime and Skill digest as the run record gives them, carries a `schema` value (`kaal-tests/eval@1`), and has no verdict field.
- A target Case for each (TC38, TC39), RED until delivered. REQ11 and REQ12 and their target Cases live in the enduring solution (`11-requirements/` and its `test-cases/` at the package root), with their guids preserved; only the change-specific gaps G1 and G2 and their change Cases are in this Change. TC38 checks a completeness mismatch apart from an outcome mismatch.

TC38, the target Case of REQ11, also declares that it verifies REVIEWS' block B5 (guid `021fee6a-8a49-4e20-b16d-6b4efbb8b71a`). The block is a target and knows nothing about Cases: one relationship, a Case verifies a target guid (see C4). TC38 stays in the solution, and the reverse lookup by the block's guid is TESTS'.

## Order

The `eval` command lives in the same CLI that C1 builds, so this Change's DO follows C1's DO. It waits on no supplier, so it states no blocks. C1 stays blocked until its own five blocks are GREEN.

## Out of scope

Running agents, arms, the scrubbed environment, configuration, the review report and its baseline comparison (REVIEWS); deciding whether a PR check passes (CONTROLS); wiring the PR check and the merge queue, and any change to the rules on main (GUARDS, discussed at the design review); creating eval definitions (GUIDES).
