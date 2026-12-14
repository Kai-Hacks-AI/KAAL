---
id: CHG66
guid: ce575d98-9206-4352-97aa-bc8ebf405f6d
---

# PLAN - Engineering runs the workflow judge in CI and records a baseline tied to a revision

## Why

Kai's sequence for workflow governance (2026-12-14), step 2: the judge of CHG65 exists, and now CI must run it, so that compliance is continuously visible and a baseline exists that is not read off one container. His criteria for this step: compliance continuously visible in CI; a reproducible baseline tied to a repository revision; honest verdicts that block no delivery; no ratchet and no enforcement. Nothing in this Change makes a check required, tolerates a violation or authorises a WIRE.

Read on main: `kaal-engineering.yml` exists only as source (`engineering/13-source/github/workflows/`), never wired; no row of it judges the workflows; the standing Test Case TC725 of CHG65 runs the judge on the real repository, but only where someone runs the Cases. The row `verify engineering standard` would run that Case too, with a failure name and no findings.

## From

The judge runs nowhere in CI. What the repository's workflows do and do not follow is known only from a run in a container.

## To

1. **A row `verify engineering workflows` in `kaal-engineering.yml`** (source) that runs the judge of main, `.github/scripts/judge-workflows.sh`, from a checkout of main over a checkout of the delivery taken as data. No step of a judged workflow runs, no secret is used, the workflow grants `contents: read` only and neither checkout keeps credentials. It states one value twice, as a job summary and as the JSON `result` (STD1 items 3 and 4): `{row, outcome, reason, counts: {findings, fail, unknown, items}, failed, os, artifact, judge, findings}`, where `outcome` is what the judge printed (PASS, FAIL or UNKNOWN), `failed` names every open finding (`item N: <workflow>` or `<rule>: <capability>`), `artifact` is the revision judged and `judge` is the revision of main whose judge ran. The summary also names how to reproduce the verdict by hand. The row is detective and never required.
2. **Honest and not blocking.** The step succeeds when the judge ran and its verdict was reported, whatever the verdict (the precedent of `verify engineering change`: reporting is not blocking). It fails only as ERROR: no judge, a verdict that cannot be read, or a printed verdict that disagrees with the exit status of the judge. ERROR is never PASS and UNKNOWN is never PASS.
3. **Reproducible, tied to a revision.** The judge is deterministic over a tree, and the result holds nothing that changes between runs of one revision (no time, no run number). The revision and the judge's revision are in the result, so the same checkout and the same judge give the same outcome and findings by hand. No baseline file, tolerance list or exemption exists; the baseline is the recorded result at a revision, and the ratchet (step 3) is a later Change that compares with it.
4. **Runs whenever Engineering is touched.** The decision of `identify engineering impact` lists the row, running exactly when a conf of Engineering covers a changed path (everything under `.github/` and `engineering/`), and the row waits for it. A delivery that touches only a package skips the row and the decision says so: this is a stated limit, not a claim of compliance, and the coverage can be widened in a later Change.
5. **Ownership:** `kaal-engineering.yml` is listed in the `workflows` key of `engineering/.kaal/config/engineering.conf` (STD1 item 13), so wiring the row adds no violation to the baseline: the judge over a tree with `kaal-engineering.yml` wired reports no open finding of it.

The judge reads the standard the delivery carries, because the delivery is what is judged; keeping that standard intact is for review and routing, not for this row.

**TESTS stays out of the loop.** The row calls no `kaal-tests` and depends on none: the native runner's exit decides the verdict of a Case, as for every row, and the row's `result` is the same plain JSON that any observer, `kaal-tests` among them, could later read and trace without becoming a dependency of this row.

## Because

A verdict nobody can see, or cannot reproduce, cannot be ratcheted. The judge reports one value; recording it at a revision, in CI, on every delivery that touches Engineering, is what a later ratchet can compare against, and keeping the row detective is what lets the violations be remediated Change by Change without blocking the Changes that remediate them (Kai).

## Blocks

[BLK1](blocks/BLK1-the-judge-is-on-main.md): the judge of CHG65 and its item 13 on main. [TC733](blocks/BLK1-the-judge-is-on-main.case.test.ts) verifies it, and is RED until CHG65 is promoted and this collector is synchronised; the DO waits for it to be GREEN.

## Test Cases

[TC729](gaps/GAP1-ci-judges-the-workflows-and-says-the-verdict.case.test.ts) verifies [GAP1](gaps/GAP1-ci-judges-the-workflows-and-says-the-verdict.md); [TC730](gaps/GAP2-the-row-runs-whenever-engineering-is-touched.case.test.ts) verifies [GAP2](gaps/GAP2-the-row-runs-whenever-engineering-is-touched.md); [TC731](gaps/GAP3-wiring-the-row-adds-no-violation.case.test.ts) verifies [GAP3](gaps/GAP3-wiring-the-row-adds-no-violation.md); [TC732](gaps/GAP4-the-baseline-is-reproducible-from-a-revision.case.test.ts) verifies [GAP4](gaps/GAP4-the-baseline-is-reproducible-from-a-revision.md); [TC733](blocks/BLK1-the-judge-is-on-main.case.test.ts) verifies BLK1. The environment is faked, the behaviour is real: TC729 runs the real step script of the source workflow, extracted from it, in a temporary delivery checkout and a checkout of main, against a stub judge that prints each outcome and exit status (PASS, FAIL, UNKNOWN, a crash, a missing judge, garbage, a printed verdict that disagrees with the exit status), and reads the written result, the exit status of the step and the summary. TC730 runs the real `impact.sh`. TC731 and TC732 run the real judge over small trees, twice, and the real step script with the real judge. TC733 reads main. RED today: 11 of 13 tests across the five files fail (the missing row, its decision entry, its conf entry and the missing judge); validated GREEN against a throwaway row and conf edit on top of the CHG65 collector, then removed.

TC729 to TC732 are Change Cases and die with the Change. The DO adds one standing Case beside the standard, **TC734**, `engineering/13-source/github/workflows/judge-row.case.test.ts`, which verifies the standard (STD1, `5e0a19e5-6504-465a-8994-3b9291d03d45`) and holds the behaviour of TC729 to TC732 as permanent Cases without change-specific wording. TC733 dies with the Change. TC725 stays RED as declared debt, and `verify engineering standard` will therefore report FAIL on it once wired: the same debt shown twice, accepted here and not changed.

## Order

Collector `kaal/engineering/workflow-baseline` from main. The DO waits for CHG65 on main (BLK1 GREEN) through a SYNC, and changes `kaal-engineering.yml` (source), `engineering/.kaal/config/engineering.conf` and adds TC734. Then promotion (Promoting). No WIRE is requested. Three files would be wired, each by Kai's own go on its exact PR and in this order, the way CHG49 split them: first `.github/scripts/judge-workflows.sh` and `.github/.kaal/config/engineering.conf` (copies of main), then `.github/workflows/kaal-engineering.yml`, so that the first run finds the judge in main. Wiring `kaal-engineering.yml` brings in all its other rows too (identify, open, prepare, verify standard, active and verify change), none required. `github.yml` is not part of this Change: the judge does not need it, and wiring it changes the names of the required CodeQL and Dependency Review checks, which is the Owner's separate ruleset decision. The ACT records the first real run: the baseline (outcome, counts, revision, judge revision), compared with the 38 findings read in a container, and any difference is reported as it is.

## Out of scope

Any WIRE, the ratchet and any baseline file, any required check or ruleset change, remediation of a workflow, the wiring of `github.yml`, widening the impact coverage to packages, a dependency on `kaal-tests`, and changes to the judge (CHG65).
