---
id: CHG1
guid: 8eb6fc0c-4869-4ae5-a318-f39e0a466d77
---

# PLAN CHG1 - kaal-releases rc.0: a Release declares its composition and the declaration is checked

## Why

A Release is today only prose in release PLANs and readiness records. What it contains and at which versions is nowhere declared in one place, so a doubled or unversioned deliverable goes unseen. RELEASES owns release mechanics: what a Release is, its declared identity, version and composition. It does not own the versions of the components or how they are packaged: a Release may contain independently versioned deliverables and non-JavaScript artifacts, and a synchronized version across packages is a consumer policy that KAAL Engineering may choose on top. The first increment is the smallest of those, the declared composition and a check that the declaration is well formed. It stands alone, reads nothing but `release.md`, and follows the SHARES command contract from the outset.

## Who owns what

PLANS owns planning mechanics: gaps, blocks, evidence relationships and the generic readiness semantics. CHANGES owns change mechanics. RELEASES owns release mechanics. PRIORITISES (earlier ROADMAPS) owns portfolio mechanics. Each works independently and no peer is a dependency; a consumer composes them, for example the PLANS readiness verdict on a Release Plan together with the RELEASES scope check. This PLAN deliberately does **not** implement generic plan readiness (an earlier draft of this PR did; that belongs to PLANS). Readiness, closure (ACT) and publication remain separate acts with their own authority.

## The move

Current truth: no kaal-releases on main. Intended truth: [10-intent](../../10-intent/intent.md) and [11-requirements](../../11-requirements/REQ1.md) with its permanent Case [TC1](../../11-requirements/REQ1.test.ts). This folder holds the delta:

- [gaps/GAP1](gaps/GAP1-release-composition-unproven.md): a Release composition is not declared or checked. Target: REQ1.

## Cases

- **TC1** (permanent requirement Case, in the PLAN because it stays after the Change): runs the public command `kaal-releases composition <release-dir>` on fixture Releases and checks the What: a composition of independently versioned deliverables, including a non-JavaScript one, is well formed (PASS); a doubled deliverable and a deliverable without a version break it (FAIL, the deliverable named in the detail); an unreadable Release, one without a version or one without deliverables is UNKNOWN. It checks the result against the common SHARES contract (`kaal-shares/result@1`, exit 0 PASS, 1 FAIL, 2 UNKNOWN, help), with the composition evidence in `detail`, and defines no envelope or exit-code mapping of its own. SHARES is the one allowed common dependency, for the contract only; the Case itself imports nothing. It is RED because the command does not exist.
- **TC2** (change Case of GAP1, dies with the Change): reads the Observer's report for TC1; GREEN closes the gap, RED keeps it open, no report is UNKNOWN (skipped), per the Change Case standard.

## Status

PLAN only; no block, because the Case needs nothing from a supplier. DO needs this PLAN merged on main. Not here: scope negotiation, the Skill, packaging, any promotion, WIRE or publication (each needs Kai's go).
