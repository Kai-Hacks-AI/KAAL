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
