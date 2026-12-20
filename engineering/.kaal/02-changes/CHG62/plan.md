---
id: CHG62
guid: 6e86a3ea-1077-4368-9885-8c0446d6ca4e
---

# PLAN - publication is blocked unless the release tag precondition holds

## Why

Kai (release-control ruling, 12-13): publication without a valid release tag must be blocked by the publishing mechanism, not by a procedure. The tag must exist, resolve to the authorized artifact's source commit M, stand for the package identity and version of the authorization, and be protected against mutation and deletion. HOSTS rc.1 was published without a tag; the guard never asked for one. The rc.1 tag stays untagged until the evidence is assessed and Kai authorizes any historical correction. This PLAN proposes only; no tag, release or publication is authorized.

## From

`kaal-publishing.yml` stages a package without looking at a release tag. The guard accepts a dispatch commit that descends from M with the package unchanged, and Confirm compares provenance without a stated rule for which commit npm's provenance must name.

## To

Three marked blocks in the source `engineering/13-source/github/workflows/kaal-publishing.yml`, each readable and testable on its own:

1. **`# tag-begin ... # tag-end`** (before staging, after the guard): the tag `<name>@<version>` (from the package, equal to the authorization's name and version) matches `releaseTagPattern` of `publishing.json`, exists (the checkout fetches tags), and `<tag>^{commit}` equals the authorization's `sourceRevision` M. FAIL names the tag and both commits.
2. **`# tag-protection-begin ... # tag-protection-end`** (before staging): the live rulesets are read through the public API and one active tag-target ruleset must cover the tag (included, not excluded), with the rules `update`, `deletion` and `non_fast_forward` and no bypass actor. No such ruleset is FAIL; an API that cannot be read is UNKNOWN. Both stop staging.
3. **`# tag-confirm-begin ... # tag-confirm-end`** (Confirm): the three-commit rule below.

Order: guard, then tag, then tag protection, then preflight and `packages-tool.sh pick`. No dispatch input skips them, and `stage-publishing` needs `prepare-publishing`. The summary says "release tag" with the verdict.

**The three commits.** The tag and the authorization name M, the artifact source. D is the commit the staging run was dispatched from (it descends from or equals M, package unchanged since: today's guard). P is the commit npm's provenance names. Rule: P must equal the D recorded in the staging receipt; M must be an ancestor of or equal to P; the package (apart from `02-releases`) must be unchanged between M and P. P differing from M is expected and never a failure by itself. A provenance commit that cannot be read is UNKNOWN. The tag keeps its meaning (M); provenance shows the relation to D and P instead of replacing it.

**Evidence from HOSTS rc.1 (public npm attestation):** P = `19cd5309` (the #4683 WIRE commit), M = `beac57bd`; M is an ancestor of P, the HOSTS package content between them is identical, and the registry integrity equals the authorization's. The rule would hold for rc.1, which shows the relation, not that rc.1 satisfied today's controls. The rc.1 tag is not created by this PLAN.

**Bootstrap (proposal, no new machinery in rc.2 first):** provenance verification can be demonstrated before rc.2 on controlled evidence: the HOSTS `observeProvenance` source (on main, CHG26) is run from source with its offline verifier and pinned trust root, against the real public rc.1 attestation recorded as a fixture, plus tampered and no-attestation variants (FAIL, UNKNOWN). That demonstration Case is owned by PACKAGES and HOSTS and is a block for publication readiness, not a part of this PLAN. Confirm then verifies the actual published artifact afterwards. The gate is not waived to obtain the machinery.

**What PACKAGES (#5101) can have from the live ruleset:** the tag-protection block observes `{ruleset id, target tag, enforcement, covers <tag>, rules, bypass actors}` from the rulesets API for a named tag ref, with PASS (protected), FAIL (not covered or bypassable) and UNKNOWN (unreadable). PACKAGES may read exactly that shape as protection evidence for a ref.

## Because

A mandatory control belongs in the mechanism that publishes. Separating M, D and P keeps the tag's meaning (the authorized source) while giving Confirm a precise, checkable rule instead of equality of unlike commits. UNKNOWN stays distinct from FAIL; nothing reads as PASS when it cannot be shown. Unreachable rulesets are UNKNOWN because "cannot see the protection" is not "protected".

## Test Cases

[TC683](gaps/GAP1-tag-identifies-source.case.test.ts) verifies [GAP1](gaps/GAP1-tag-identifies-source.md); [TC684](gaps/GAP2-three-commits.case.test.ts) verifies [GAP2](gaps/GAP2-three-commits.md); [TC685](gaps/GAP3-tag-is-protected.case.test.ts) verifies [GAP3](gaps/GAP3-tag-is-protected.md); [TC686](gaps/GAP4-enforced-before-staging.case.test.ts) verifies [GAP4](gaps/GAP4-enforced-before-staging.md); [TC687](gaps/GAP5-identity-matches.case.test.ts) verifies [GAP5](gaps/GAP5-identity-matches.md). They cut the marked blocks from the source workflow and run them on a synthetic git history (M and D commits) with a fake `npm` and a fake `curl` serving recorded public ruleset answers (`fixtures/`), so the environment is faked and the behaviour is not. RED today (30 tests, no block exists); validated GREEN (30/30) against a throwaway implementation, which was removed.

## Order

The collector `kaal/engineering/release-tag-precondition` is cut from main. The DO adds the three blocks to the source workflow only. A WIRE of `.github/workflows/kaal-publishing.yml` is separate and needs Kai's own go; the first run is Kai's. The Confirm change needs the staging receipt to record D (a PACKAGES fact, see Needs).

## Needs (stated, not solved here)

- PACKAGES (#5101): the Ship side of the same precondition and the shape of protection evidence; it passes `--repository`. Engineering keeps the order tag, then Ship.
- PACKAGES/HOSTS: the controlled-evidence provenance demonstration (bootstrap) before any rc.2 publication.
- Limit: no gate stops a human running `npm publish` by hand (the rc.0 path); there the conditions are verified by procedure before and by Confirm after.

## Out of scope

Any WIRE, tag creation (including HOSTS rc.1), ruleset change, publication, or change to HOSTS or PACKAGES source.

## Amendment 2 - requested by the CPO on the DO (PR 5104, HOLD)

(1) A ruleset answer with missing or malformed bypass actors, rules or included ref patterns is UNKNOWN, never inferred protection (GAP6, [TC692](gaps/GAP6-incomplete-ruleset-evidence-is-unknown.case.test.ts)). (2) The commit relation step keeps `continue-on-error` so its output is visible, but a later step that always runs fails Confirm unless the relation outcome is `success`, so FAIL and UNKNOWN reach the overall verdict; an empty provenance commit (until HOSTS supplies it) fails Confirm as UNKNOWN, never PASS (GAP7, [TC693](gaps/GAP7-the-relation-verdict-reaches-the-overall-verdict.case.test.ts)). Two Cases are added, RED against the collector as it stands.

## Amendment 3 - requested by the CPO (#5226, comments 7888746742 and 7888934255; #5278 review)

Revised in place after the CPO's review of #5278, because the PLAN is not merged yet. The review asked to define and test how one HOSTS observation is read: an overall FAIL or UNKNOWN that holds an apparently valid attestation, and attestations that conflict in source commit, binding or authenticity. FAIL and UNKNOWN must stay apart through GAP7. The answer is GAP9's ordered rule, TC774 and the verdict output read by GAP7.

The CPO agreed the order (CHG62 amendment, DO, ACT, promotion; then CHG43) and set three conditions on this amendment:
- reuse PACKAGES' `verify package tag` through the tool boundary;
- take P from HOSTS CHG28's provenance observation, and do not resolve the M/D/P relation in workflow code;
- keep the Cases' intent, prove that they detect a regression, and establish the cause of the #5119 observation failure.

CHG63 is not a prerequisite and does not hold up this Change. Nothing here authorizes a WIRE, a live run, a tag, a pin, a candidate, an evaluation, a staging or a publication.

### What changes

1. **The tag correspondence is PACKAGES'** ([GAP8](gaps/GAP8-tag-correspondence-is-packages.md), [TC773](gaps/GAP8-tag-correspondence-is-packages.case.test.ts)).
   - `# tag-begin` keeps the identity check (GAP5) and the pattern check. It replaces its own `git rev-parse` with `packages-tool.sh verify package tag . <name@version> --commit <M> --remote https://github.com/<github.repository>.git`, read as `0:PASS`, `1:FAIL` or `2:UNKNOWN`. Anything else is ERROR, and only PASS continues.
   - The PACKAGES install step moves before the tag step, because the tool needs its dependencies. It is still a `npm ci --ignore-scripts` of `packages/kaal-packages`.
   - The block's tool path can be replaced by a Case (`PACKAGES_TOOL_SH`, as the Confirm block already allows).
2. **The tag protection stays Engineering's observation** (GAP3 and GAP6, unchanged).
   - What PACKAGES' Ship gate BLK1 can read from it is the shape the original PLAN states ("What PACKAGES (#5101) can have from the live ruleset"). Handing that observation to Ship is the completion of PACKAGES' Ship gate (agreed order, step 3), not this Change. This amendment adds no output for it.
   - The pattern-level `# protection-begin` block of CHG28, which builds Ship's `protection.json` today, stays as it is until then, because CHG28's Case on main reads it. This is a known second read of the rulesets, recorded here and removed with the Ship gate.
3. **P is HOSTS' observation, and the relation is not resolved in workflow code** ([GAP9](gaps/GAP9-the-provenance-commit-is-hosts-observation.md), [TC774](gaps/GAP9-the-provenance-commit-is-hosts-observation.case.test.ts)).
   - The Confirm step that read the three commits calls `observeProvenance` through the installed PACKAGES dependencies, as the preflight calls `viewPackage`. It records the observation.
   - `# tag-confirm-begin` compares the observation's P with `stage.json`'s `dispatchedRevision`. Its `git merge-base` and `git diff` are removed: M's relation to D is the guard's verdict in the successful staging run, which Confirm already requires.
   - **How one observation is read** is GAP9's ordered rule, over HOSTS' result as the contract states it (`outcome`, and per attestation `authentic`, `bound`, `source`). No attestation is ignored and no verifier is added. In short:
     - HOSTS' FAIL, or any rejected attestation, is FAIL whatever else is there.
     - Any outcome but PASS is UNKNOWN, even beside an apparently valid attestation, because unverified binding or source claims decide nothing.
     - A PASS with no attestation, or with one not authentic, is UNKNOWN.
     - Among authentic attestations, any `bound: false`, or source commits other than D (which covers commits that conflict), is FAIL. These are checked before the UNKNOWNs, which are: any `bound: null`, no source stated, or a source without a full commit.
     - Otherwise PASS.
   - npm's real pair is handled as it comes. The publish attestation states no source, and the SLSA provenance states the commit (HOSTS CHG26 fixture `sigstore-2.3.1`); both must be authentic and bound.
   - **FAIL and UNKNOWN stay apart up to the overall verdict.** The block writes `verdict` (PASS, FAIL or UNKNOWN) and `reason` as step outputs. GAP7's step that always runs reads `steps.relation.outputs.verdict` beside the step outcome. It passes only on a successful step with the verdict PASS; otherwise Confirm fails naming FAIL or UNKNOWN. A missing verdict, or PASS from a step that did not succeed, is UNKNOWN. TC693's "a successful relation passes" therefore gives the verdict PASS: same intent, adjusted in the DO.

### Which evidence exists at which stage

| Stage | Evidence | Who establishes it | When it is missing or contradicted |
|---|---|---|---|
| Dispatch (prepare, before anything) | M from the authorization; D = the dispatched commit; D descends from M with the package unchanged | The existing guard (Engineering CHG30), unchanged | FAIL, nothing runs |
| Release tag (prepare, before Pick) | The authorization's name and version equal the package's; the tag is in the protected pattern | Engineering (GAP5) | FAIL, nothing staged |
| | The tag resolves to M in the repository of record | PACKAGES `verify package tag` (GAP8) | FAIL or UNKNOWN, nothing staged |
| Tag protection (prepare) | An active tag ruleset covers the tag, with no bypass | Engineering (GAP3, GAP6) | FAIL or UNKNOWN, nothing staged |
| Pack (prepare) | The packed tarball's integrity equals the authorization's | The existing fail-fast check | FAIL, nothing staged |
| Stage (stage job) | D and the run id, recorded in `stage.json` beside Ship's receipt | The existing stage block | No receipt means no Confirm |
| Confirm (after the Owner's approval on npmjs, so after publication) | P, from the version's attestation, bound to the receipt's integrity and authentic; P = D | HOSTS `observeProvenance` with the composition's verifier (GAP9) | FAIL or UNKNOWN, Confirm fails (GAP7) |

**P exists only after publication.** npm creates the provenance when the version is staged by the trusted publisher. CHG62 reads it only at Confirm, and never counts it as evidence before publication for the same artifact (the CPO's clarification). This amendment does not claim that npmjs shows a staged version's attestation before the Owner approves it, and nothing depends on it. The evidence before publication for the exact candidate is M, D, the tag, its protection and the artifact integrity. Provenance verification before publication is PACKAGES' Ship gate BLK2 and Engineering CHG43, not CHG62.

**What makes P readable, and what is UNKNOWN until then.** Both facts below were found on main on 2026-12-20.
- PACKAGES installs HOSTS from its vendored `0.0.1-rc.2` tarball (Promote PACKAGES CHG30, #4827, 2026-12-11). That build has `observeProvenance` but not CHG28's `source`, so no `source.commit` can be read through it today.
- No verifier is supplied until CHG43, so `authentic` is `null`.

Until PACKAGES vendors a HOSTS build that carries CHG28, and CHG43 supplies the verifier, the relation at Confirm is UNKNOWN by construction and Confirm fails. That is the intended answer, never PASS. Both are stated as Needs.

### Test Cases and regression detection

- **TC683 to TC687, TC692 and TC693 keep their intent.**
  - GAP1's Cases run the real block against a repository of record that the Case builds (a bare repository). The tool path is a thin wrapper that calls PACKAGES' own `verifyTag` from this repository's source and answers as the command does (SHARES result, exit 0, 1 or 2). So the correspondence judged is PACKAGES' own, not a copy. They still cover: a tag on M passes; an annotated tag is dereferenced; a missing tag is FAIL naming it; a tag on another commit is FAIL naming both; a name outside the pattern is FAIL.
  - The checkout no longer needs the tags fetched for this check, so that structural test becomes: the block calls the tool and holds no tag resolution of its own.
  - GAP5's "matching identity passes" reaches the tool too, so it gets the same tool path.
  - GAP2's Cases keep their verdicts (P = D passes though P differs from M; P differs from D is FAIL naming M, D and P; an unreadable P is UNKNOWN), now fed with a recorded HOSTS observation. Its two Cases on "P does not descend from M" and "the package changed between M and P" become guard Cases on D: the guard refuses a D that does not descend from M, or with the package changed, so no successful staging run, and so no Confirm, can have them.
- **TC773 (GAP8)** runs the tag block with a stand-in for the tool at each of PACKAGES' answers. PASS continues. FAIL and UNKNOWN stop with PACKAGES' report. An unexpected exit, or an output that is not a result, stops as ERROR. It also fails if the block holds its own tag resolution.
- **TC774 (GAP9)** runs `# tag-confirm-begin` on recorded HOSTS observations, step by step through GAP9's rule, and checks both the exit and the written verdict. It covers:
  - npm's pair passing with P = D;
  - an overall FAIL or UNKNOWN that contains an apparently valid attestation;
  - a rejection inside an UNKNOWN observation (FAIL);
  - unverified claims of another commit or of no binding (UNKNOWN);
  - an ERROR outcome, or none;
  - a PASS that is empty or holds an attestation not authentic;
  - attestations that differ in binding (`false`, FAIL; `null`, UNKNOWN);
  - attestations that name different commits (FAIL, also beside an unknown binding);
  - no source, a source without a full commit, and a short commit (UNKNOWN);
  - no observation, an unreadable observation, and no recorded D.

  It also runs `# relation-verdict-begin` and checks that FAIL stays FAIL, UNKNOWN stays UNKNOWN, a missing verdict is UNKNOWN, and PASS needs a successful step. It also fails if the block runs any `git` command, and if Confirm still sets P empty instead of calling `observeProvenance` before the block.
- **Checked before this amendment (Linux, Node 24.24.0).** Against the collector as it stands, TC773 is RED (1 of 10 tests pass) and TC774 is RED (2 of 33 pass). Against a throwaway implementation of the blocks above, both are GREEN (10 of 10, 33 of 33), and the implementation was removed. That implementation also turns the old Cases the DO adjusts RED, as expected: TC683 (4 tests), TC684 (2) and TC687 (1), which ask for the old local resolution; and TC693 (1), whose successful step now also needs the verdict PASS. TC685, TC686 and TC692 (GAP3, GAP4, GAP6) stay GREEN.
- **Regression detection is shown in the DO, not assumed.** For every Case file, the DO names one mutation of the workflow source and records that the Case is RED against it and GREEN against the source. The mutations: the tool's FAIL read as PASS; the UNKNOWN branch removed; the protection's bypass check removed; P compared with M; an overall UNKNOWN with an apparently valid attestation read as PASS; the first attestation's commit taken instead of all; the relation step's verdict not read by the step that always runs.
- **Where the Cases are judged.** The Cases need `bash`, `git` and `jq`. On a Windows machine without `jq` they cannot run, and that is a limit of that machine, not a PASS. The baseline of the collector at `0d8088fe` was run on Linux (Node 24.24.0): GAP1 to GAP7 pass 42 of 42. The DO is judged by the CI rows and a Linux run.

### The #5119 observation failure, established

The non-required row `observe engineering standard` on SYNC #5119 (run 50099502920, head `b7ac96f2`) failed with one mismatch: **TC725 RED and listed by no open defect, GREEN on its base `b5e353bd`**.
- I reproduced it on Linux with Node 24.24.0, running the row's own script: 124 Cases, 122 pass, 2 fail. TC762 is RED and known (D1). TC725 is the unlisted RED.
- TC725 (live workflows follow the standard, CHG65 and CHG70) reports `FAIL kaal-publishing.yml workflow-drift`. CHG62's DO changed the workflow source `engineering/13-source/github/workflows/kaal-publishing.yml`, and the live `.github/workflows/kaal-publishing.yml` is not its copy, because the WIRE is separate.
- #5104 did not show it because TC725 reached main (CHG70, 2026-12-16) after #5104 was checked. The SYNC put the two together.
- It is not CHG63's Cases, and it is not a fault of the Case.

**Consequence for this Change.** Once this collector is synced with main, it shows the same TC725 drift, because its DO (#5104) already changed the source. The DO update keeps it. The promotion of CHG62 would bring it to main until the WIRE of `kaal-publishing.yml`.
- The WIRE activates the tag gate in the live workflow, so it needs the Owner's own go.
- Recent promotions have been followed by their WIRE the same day, as CHG71 was (#5243, then #5247). That cannot be assumed here.
- How main carries the drift between the promotion and an authorized WIRE is decided at the promotion, by the CPO and the Owner. This amendment does not decide it. The CPO accepted this explanation (#5278 review). At the promotion gate, Engineering returns an explicit disposition of the drift and a coordinated WIRE plan for separate authorization. No waiver, no indefinite drift and no early activation is asked for here.

### Order on the collector

1. A **SYNC** of main into `kaal/engineering/release-tag-precondition`, which is 54 commits behind. It brings PACKAGES CHG35 (`verify package tag`), Engineering CHG71's publishing changes and TC725. A conflict in `kaal-publishing.yml` is resolved in the SYNC, keeping main's text and CHG62's blocks.
2. The **DO update** on that base: the blocks above, TC773 and TC774, the adjusted Cases and the mutation record.
3. The **ACT**, then a separately reviewed **promotion**, one at a time.

The copy of CHG62 carried into `kaal/engineering/artifact-handoff` by SYNC #5119 is superseded by main after the promotion. CHG63's lane picks that up by its own SYNC, and nothing in CHG62 waits for it.

### Needs (stated, not solved here)

- **PACKAGES:** vendor a HOSTS build that carries CHG28's `source`, so that P is readable through the installed dependencies. Until then the relation is UNKNOWN.
- **Engineering CHG43:** the verifier the composition passes to `observeProvenance`. Until then `authentic` is `null`, so the relation is UNKNOWN.
- **PACKAGES:** the Ship gate's BLK1, reading `tag-protection.json`, and BLK2, the provenance relationship before publication. Then CHG28's pattern-level protection read is removed.
- **HOSTS** offers no git ancestry read. The guard's M-to-D check stays git in the workflow, as it has been since Engineering CHG30. CHG62 adds no second resolution. Moving the guard behind HOSTS would be a HOSTS need and a separate Change.

## Amendment 4 - requested by the CPO (decision (a) on #5280)

**Why.** I judged the DO of amendment 3 (#5280) with Engineering CHG65's workflow judge as if it were wired, by copying the source to `.github/workflows`. The judge reported **item 5 FAIL: "a failure is concealed by continue-on-error"**.
- The cause is the relation step's `continue-on-error: true`, from amendment 2 (GAP7).
- The collector gave the same finding before #5280, so it is older than amendment 3.
- The live workflow is unaffected until a WIRE, but the WIRE would fail the workflow standard as things stand.

The CPO chose to fix it in the Change (option (a)): amendment 4 and its DO come before the ACT.

### What changes

[GAP10](gaps/GAP10-the-relation-step-conceals-no-failure.md), verified by [TC775](gaps/GAP10-the-relation-step-conceals-no-failure.case.test.ts):
1. The relation step (`id: relation`) loses `continue-on-error`.
2. `# tag-confirm-begin` writes `verdict` and `reason` as before, then exits 0 for every verdict, including FAIL and UNKNOWN. It fails its step only when it cannot report, for example when a tool errors under `bash -e` before a verdict is written.
3. The always-run step of GAP7 (`# relation-verdict-begin`) is unchanged. It passes only when the relation step succeeded and its verdict is PASS. FAIL and UNKNOWN fail Confirm under their own names, and a relation step that failed, or wrote no verdict, fails Confirm as UNKNOWN.

So no failure is discarded: every path other than PASS ends with that step exiting non-zero, and the step has no `continue-on-error`. What Confirm decides is unchanged, and GAP9's ordered rule is unchanged. Only the place where the failure is raised moves.

GAP7 and GAP9 each get an "Amendment 4:" note.

### Test Cases and regression detection

- **TC775 (GAP10)** runs CHG65's own judge (`engineering/13-source/github/scripts/judge-workflows.sh`) on a temporary root that holds:
  - this repository's `standard.md`;
  - Engineering's conf;
  - the workflow source, placed as `.github/workflows/kaal-publishing.yml`.

  It asserts that the judge reports on the workflow and finds no item-5 failure in it. It also checks:
  - the relation step and the deciding step have no `continue-on-error`, and the deciding step always runs;
  - the relation block reports PASS, FAIL and UNKNOWN as its verdict and exits 0 for each;
  - the deciding step fails Confirm as FAIL for a FAIL verdict, as UNKNOWN for an UNKNOWN verdict, and as UNKNOWN for a relation step that could not report.
- **Adjusted by the DO, with the same intent** (each asks for the old exit status):
  - TC693's first test, which asserts `continue-on-error`, becomes: the relation step has an id, and a later step that always runs reads its outcome and its verdict.
  - TC774's check of a FAIL or UNKNOWN verdict asks for exit 0 and the verdict output, where it asked for a non-zero exit. The verdict and the reason text are unchanged.
  - TC684's two tests that ran the relation block ask for the verdict output (FAIL naming M, D and P; UNKNOWN) in place of a non-zero exit.
- **Checked before this amendment (Linux, Node 24.24.0).**
  - Against the collector at `a8ac76a9`, TC775 is RED: 5 of 9 tests pass. The 4 that fail are the judge finding, `continue-on-error` on the relation step, and the FAIL and UNKNOWN relations, which still exit non-zero.
  - Against a throwaway implementation of items 1 and 2, TC775 is GREEN: 9 of 9. The throwaway also turns RED the tests listed above, and only those: TC684 (2 tests), TC693 (1) and TC774 (24).
  - The throwaway was removed.
- **The DO's mutation record** keeps M1 to M10. It replaces M11 with two mutations, each of which must turn TC775 RED: `continue-on-error: true` put back on the relation step; and the block exiting non-zero on a FAIL or UNKNOWN verdict.

### Order on the collector

1. This PLAN amendment.
2. Its DO: items 1 and 2, the adjusted Cases and the mutation record. The DO of amendment 3 is merged (#5280).
3. The ACT, then a separately reviewed promotion with the TC725 disposition and the coordinated WIRE plan.

The WIRE plan no longer needs a precondition for item 5, because TC775 holds the workflow to the standard before the promotion.

Nothing here authorizes a WIRE, a live run, a tag, a pin, a candidate, an evaluation, a staging or a publication.
