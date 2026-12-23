---
id: CHG77
guid: ea11f06f-8a6d-4808-a25d-4d45f2990305
---

# PLAN - Engineering supplies the evidence Ship's release-tag gate reads

## Why

PACKAGES CHG39 is on main (promotion #5319, `8dda017b`): Ship now refuses a delivery unless it is given the repository, the repository of record and Engineering's observation of the live tag ruleset (`--repository`, `--remote`, `--tag-protection`). Its PLAN says who produces the observation: *"It is the Engineering follow-on Change's to produce; this Change only reads it."* The CPO handover of 22 December asks for that follow-on and then its WIRE. Until it exists, `stage publishing` calls Ship without those options, so Ship answers UNKNOWN and staging stays fail-closed.

This PLAN proposes only. It authorizes no DO, WIRE, live dispatch, staging, tag or publication. The HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 are unchanged. No ruleset is written; the tag ruleset is only read, as it is today.

## From

- `stage publishing` runs `packages-tool.sh ship` with `--registry`, `--dist-tag`, `--authorization`, `--policy`, `--protection` and `--receipt`. It passes no `--repository`, `--remote` or `--tag-protection`.
- The stage job's checkout has no `fetch-depth`, so it holds one commit; Ship's ancestry condition cannot be read there.
- **`PACKAGE` and `record` exist only in prepare publishing** (a job `env` value and a shell variable of one step). The stage job defines neither, and no shell variable crosses jobs. Nothing checks that a package folder, a repository of record and an observation belong together.
- **The tag ruleset is read twice, and the two checks are not equivalent** (the first draft of this PLAN called the first stricter; that was inaccurate):
  - the `tag-protection` block (`curl`, every active tag ruleset) asks of one ruleset that it be active, a tag ruleset, without bypass actors, with the rules `update`, `deletion` and `non_fast_forward`, and that its include patterns **cover this particular tag** while its exclusions **do not hit it**. Exclusions of other tags are allowed;
  - the second block (`gh api`) takes a tag ruleset whose include list **contains the configured release-tag pattern** and asks that it be active, without bypass actors, with the three rules, and with **no exclusion at all**. It does not look at the particular tag.
  A release is allowed to proceed today only when both hold. Both are policy of record.

## To

1. **One read, both predicates, one observation (GAP2).** The `tag-protection` block reads the rulesets once and writes `$RUNNER_TEMP/tag-protection.json`, one JSON object of the contract CHG39 settled: `{outcome, repository, rulesetId, target, enforcement, covers, rules, bypassActors}`. `outcome` is PASS only when **one active tag ruleset satisfies both predicates above together**: its include list contains the configured pattern, it has no exclusion, it covers this tag, no exclusion hits it, no bypass actor, the three rules. Anything else is FAIL; a ruleset that cannot be read or lacks bypass actors, rules or ref patterns is UNKNOWN. The block still fails the step on FAIL and UNKNOWN. `repository` is the string passed as `--remote`, from one variable per job.
   - **The one difference from today, for CPO decision.** Today the two predicates may be met by two different rulesets (one covering the tag, another holding the configured pattern). One observation describes one ruleset, so the PLAN requires both of the same ruleset. That is the same policy applied to one object, and nothing stricter is proposed beyond that. On the live repository there is exactly one active tag ruleset (`50 - publishing`, read-only), so no release changes status. If the CPO prefers to keep two rulesets possible, the alternative is a second observation file, and the Cases below would change accordingly.
2. **`protection.json` is derived (GAP3).** The second read and its copy of the ruleset are retired, not any check: the policy of the second block now lives in the one read. A block `protection-json` in prepare copies the observation into the `kaal-publishing-handoff` artifact and writes `policy.json` and `protection.json`, with `verified` true only when the observation's outcome is PASS.
3. **The stage job binds its inputs (GAP1, GAP4).** The stage job gets `PACKAGE: ${{ inputs.package }}` (the dispatch input prepare uses, in the same run) and `fetch-depth: 0`. A block `stage-inputs` runs before the Ship call and **reconstructs and checks** rather than trusts:
   - the record is rebuilt from `publishing.json` at the checked-out revision, with the same expression as prepare;
   - the observation in the handoff must exist (else UNKNOWN) and its `repository` must equal that record (else FAIL);
   - the package folder's `name` and `version` must equal those of the Pack receipt in the handoff (else FAIL), and it must be a git work tree (else UNKNOWN);
   - only then it sets `SHIP_ARGS=(--repository "$PACKAGE" --remote "$record" --tag-protection <observation>)`, and the call passes `"${SHIP_ARGS[@]}"`. Each refusal exits 1 before Ship is called, and Ship remains the judge of the gate: the workflow produces and binds inputs and duplicates no PACKAGES logic.

Nothing is decided about authorizations, tags, dispatch or publication. No live authorization, WIRE or run is part of this PLAN.

## Because

The gate is only as good as the evidence it is given, and the evidence is Engineering's. One read keeps one policy; naming the repository binds the observation to the repository Ship verified the tag in; the stage job cannot assume what only prepare knew.

## Test Cases

All are Change Cases, RED on main (12 of 12). They read the workflow source, or the copy `KAAL_WORKFLOW_UNDER_TEST` names.

- [TC783](gaps/GAP1-stage-publishing-gives-ship-the-three-inputs.case.test.ts) verifies [GAP1](gaps/GAP1-stage-publishing-gives-ship-the-three-inputs.md): the Ship call, `PACKAGE` and the full history in the stage job.
- [TC784](gaps/GAP2-one-read-writes-the-observation.case.test.ts) verifies [GAP2](gaps/GAP2-one-read-writes-the-observation.md). It runs the observation block against a fake `curl`. It discriminates the two predicates: **another tag excluded from the configured pattern** (the tag is covered, the pattern is not whole) is FAIL; **a broader include that covers the tag but is not the configured pattern** is FAIL; an exclusion that hits the tag, a bypass actor, a missing rule, another target and a non-active enforcement are FAIL; unreadable or incomplete rulesets are UNKNOWN.
- [TC785](gaps/GAP3-the-ruleset-is-read-once.case.test.ts) verifies [GAP3](gaps/GAP3-the-ruleset-is-read-once.md): one read, and the `protection-json` block run for real (verified only on PASS; no observation, no file).
- [TC786](gaps/GAP4-the-stage-job-binds-its-inputs.case.test.ts) verifies [GAP4](gaps/GAP4-the-stage-job-binds-its-inputs.md). **The real handoff, end to end.** In a real git repository with the package at `packages/kaal-x` (as on main) and a bare repository of record, the observation block, the `protection-json` block and the `stage-inputs` block run in order, and PACKAGES' own `ship` (only npm doubled) is given the arguments they built: it stages once. A missing observation, an observation of another repository, a package folder that is not the package Pack made and a folder without a git work tree each stop the block and Ship is never reached; an observation that states FAIL is carried to Ship, which refuses without asking npm.

Checked before this PLAN: against a throwaway implementation of the workflow (not committed), the 12 tests pass; dropping the exclusion predicate, or the configured-pattern predicate, turns TC784 red.

## Order

The collector `kaal/engineering/ship-gate-evidence` is cut from main. PLAN, then DO (the source `engineering/13-source/github/workflows/kaal-publishing.yml` only, nothing wired), then ACT, then promotion by Promoting. The WIRE (`kaal-publishing.yml`, a copy of main) is a separate PR on the Owner's own go after the DO. A live demonstration of Ship's gate is the separate controlled-provenance Change and needs its own authorization.

## Amendment 1 - a genuinely shallow checkout cannot establish ancestry

The CPO approved the PLAN with one more demonstration for the DO: *"demonstrate a genuinely shallow checkout (not merely a non-worktree) cannot establish unavailable ancestry, without invoking npm."* This amendment names the Case, as the rules ask before a DO adds one, and nothing else changes.

- [TC789](gaps/GAP4-a-shallow-checkout-cannot-stage.case.test.ts) verifies [GAP4](gaps/GAP4-the-stage-job-binds-its-inputs.md). In a real `git clone --depth 1` of the fixture repository (a work tree whose history stops before the source commit M):
  - the `stage-inputs` block refuses with UNKNOWN (missing evidence), so Ship is not reached;
  - and when PACKAGES' own `ship` is given that shallow checkout anyway, its gate answers UNKNOWN (the source commit is not in the repository) and npm is never asked.
- To make the first refusal come from the checkout itself rather than from a missing work tree, the `stage-inputs` block also refuses a repository that reports itself shallow (`git rev-parse --is-shallow-repository`), as UNKNOWN. The rows of the PLAN's GAP4 are otherwise unchanged: UNKNOWN is missing evidence, FAIL is contradiction.

## Amendment 2 - three standing Cases cut the old shape of the stage and protection blocks

The DO (#5327, merged) was reviewed with the standing publishing Cases reported as passing. That report came from a run cut short at twenty files; the complete run of the 49 Case files that read the publishing workflow, its scripts or `publishing.json` shows that the DO made **four tests in three standing Cases fail** that pass on the collector before it. They are not in the PLAN, which said the second read is retired "not any check", so this amendment names them before any change to them (a Test Case change in a DO needs the PLAN to name it):

| Case | Test | Why it fails now |
|---|---|---|
| TC49 (CHG28 GAP1) | the protection evidence needs the release-tag coverage and the immutability rules | it cuts the retired `protection-begin`/`protection-end` block and feeds it `RULESET_FILE`. |
| TC604 (CHG32 GAP1) | two tests of staging as Ship's call | they run the whole `stage-begin` to `stage-end` region, which now holds the `stage-inputs` block, in a sandbox with no observation, repository or package folder. |
| TC764 (CHG71 GAP2) | Ship answering PASS with status 0 is the only way the stage step passes | the same region, in a sandbox with no `engineering/.kaal/config/publishing.json` and no observation. |

The restatement keeps what each Case judged and changes only where it looks:
- **TC49:** the same discriminations (coverage of the configured pattern, no exclusion, no bypass actor, the three immutability rules, an inactive or other-target ruleset, nothing inferred) run against the `tag-protection` block, with the fake `curl` fixture of CHG77, asserting the same FAIL for each defect. None is dropped; the exclusion discriminations of TC784 stay.
- **TC604 and TC764:** their sandboxes also give the block what it now needs (the observation naming the repository of record, `publishing.json`, a package folder matching the Pack receipt, a work tree with full history), or cut `stage-inputs` out of the region so that each keeps judging Ship's call. Every assertion about Ship's status, the receipt, `stage.json` and "no other way to publish" stays.
- **No assertion is weakened.** Each restated test is shown RED against a deliberately broken block (the mutation named in its original Case), as in CHG74.

The DO is a second, Cases-only change to these three files; the source workflow does not change. Nothing is wired or activated.
