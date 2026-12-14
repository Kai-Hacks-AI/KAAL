---
id: CHG61
guid: 3b9d6e24-8f15-4c07-a2d1-6e0b9c4f7a58
---

# PLAN - Engineering: the advisory `KAAL packages` row shows dependency hints on a pull request

## Why

CHG58 delivered `outdated-hint.sh`, a script no row calls, so a pull request author sees nothing about outdated dependencies or old action pins. Kai (12-13): proceed with the small advisory workflow PLAN; the `KAAL packages` row informs and never gates, because outdated does not mean invalid; and, on the promotion of CHG58, the pull request summary must show UNKNOWN even when the script cannot execute.

## From

`engineering/13-source/github/workflows/` holds no workflow for the capability `packages`. The script `outdated-hint.sh` is on main as source only; `.github/scripts/` does not hold it and no workflow runs it.

## To

A workflow source `engineering/13-source/github/workflows/kaal-packages.yml`:

- Named `KAAL packages` (the name follows who supplies the judgement, standard item 10). It runs on `pull_request` only, with `permissions: contents: read`, no secret, and no privileged trigger.
- Its first fixed-name information row, `open packages dependencies` (item 9: information rows are never required). The workflow is Engineering's integration of PACKAGES into the engine (the CPO handover of 12-13: PACKAGES knows what to check, Engineering knows when); this row is its first increment and not its scope. Package conformance and package evaluations may join as further rows, each by its own Change, and which of them gates, and at which stage, is a separate decision. The workflow reaches a package only through the entry it declares (standard item 12) and adds no package-level dependency: internal dependencies stay HOSTS and SHARES only. Every action is pinned by commit SHA with its version in a comment.
- A marked step (`# hint-begin` to `# hint-end`) runs `bash .github/scripts/outdated-hint.sh . kaal-changed.txt` on the paths the delivery changed, shows every line it prints in the job summary and the log, and exits 0.
- **UNKNOWN on every failure to execute** (Kai): if the script is missing, `bash` or `node` is missing, the script exits non-zero (a usage error too) or prints nothing, the step writes `hint: UNKNOWN (the reader could not run)` to the summary and still exits 0. A failure to execute never reads as green, as `nothing to check` or as an empty summary.
- Outdated is information: the step exits 0 whatever the script reports. The row has no `needs`, no aggregate, no `continue-on-error`, and, after amendment 1, the outputs the workflow standard asks of every workflow: an identify job outputting `decision` and a `result` for the row (outcome UNKNOWN when the reader could not run, PASS when it ran), never a verdict that gates.

## Because

Authors see what is outdated next to the pull request, from the facts the script already reports, with no new judgement in the row: the script is CHG58's, the row only runs it and tells the truth when it cannot. Because the row informs and cannot fail, adding it needs no ruleset change and cannot block unrelated work for a date.

## Test Cases

[TC679](gaps/GAP1-row-shape.case.test.ts) verifies [GAP1](gaps/GAP1-row-shape.md): name, trigger, permissions, the fixed row name (no matrix name; later rows are not ruled out), every action pinned by SHA with a version comment, the step calls the script on the changed paths. RED today (2 tests: the source does not exist).

[TC680](gaps/GAP2-cannot-run-is-unknown.case.test.ts) verifies [GAP2](gaps/GAP2-cannot-run-is-unknown.md): the marked step, cut out of the workflow source and run on a synthetic checkout, writes `hint: UNKNOWN (the reader could not run)` and exits 0 for a missing script, scripts exiting 1, 2, 3, 7 and 127, a script that writes nothing, and a runner without `node`. RED today (8 tests).

[TC681](gaps/GAP3-hints-are-shown-never-failed.case.test.ts) verifies [GAP3](gaps/GAP3-hints-are-shown-never-failed.md): every printed line reaches the summary and the log verbatim and in order, outdated lines never fail the step, a reader that ran never says UNKNOWN. RED today (2 tests).

[TC682](gaps/GAP4-never-required.case.test.ts) verifies [GAP4](gaps/GAP4-never-required.md): no other workflow source or ruleset source names the row, and the job hides no failure. The first test passes today (nothing exists) and must stay GREEN; the second is RED.

The Cases run the real step body from the workflow source against a fake script and a fake environment: the environment is faked, not the behaviour. Validated GREEN (14/14) against a throwaway workflow source, then removed. Counts today: 13 RED, 1 GREEN.

## Order

The collector `kaal/engineering/packages-row` is cut from main. The DO adds the workflow source only; CHG58's promotion is on main already, so the script it calls is there. After the ACT and the promotion, **one WIRE** with Kai's own go on its exact PR copies two files byte-identically: `.github/workflows/kaal-packages.yml` and `.github/scripts/outdated-hint.sh` (the script has no use without the row, and the row none without the script). The WIRE needs no ruleset, variable or required check.

## Needs (stated)

- The `npm outdated` and `gh` calls need the runner's network and the job's read token for public releases: `GH_TOKEN` is the job's `github.token`, contents read; a missing token makes the affected line UNKNOWN in the script, as CHG58 states, not a failure.
- The latency of the registry (CHG58 ACT: 0.3 s to 1.6 s per dependency, one runner) is the row's cost; the row stays advisory so a slow registry cannot block a merge.
- Whether a row that says UNKNOWN should also turn the check red is an Owner choice; this PLAN keeps it green with UNKNOWN in the summary, because red on an information row would read as a gate. The CPO is asked to confirm.

## Out of scope

Any WIRE, ruleset, required check or variable; `KAAL plans` (CHG59); Dependabot; failing on outdated; a scheduled sweep; an aggregate for this row or anything that makes the row gate (its `result` output is in scope since amendment 1).

## Amendment 1 - the workflow standard Case

The standard Case (`engineering/13-source/github/workflows/standard.case.test.ts`) requires every KAAL workflow to output its decision (`changed`, `files`, `rows`) and its rows to output a result (`outcome`, `counts`, `failed`, `artifact`), and its ratchet list takes no new entries. The workflow therefore gets an identify job `identify packages impact` and a `result` on the row, instead of an exemption (Kai, 12-14, chose to conform). The result's outcome is UNKNOWN when the reader could not run and PASS when it ran: a hint is information, so a hint never makes the outcome FAIL. [TC696](gaps/GAP5-the-workflow-meets-the-standard-without-gating.case.test.ts) verifies [GAP5](gaps/GAP5-the-workflow-meets-the-standard-without-gating.md) and is added by this amendment, RED against the DO as it stands (4 tests).
