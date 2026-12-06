---
id: CHG1
guid: 8eb6fc0c-4869-4ae5-a318-f39e0a466d77
---

# PLAN CHG1 - kaal-releases rc.0: a Release declares its scope and the scope is checked

## Why

A Release is today only prose in release PLANs and readiness records. Which packages it contains and at which version is nowhere declared, so drift goes unseen. RELEASES owns release mechanics: what a Release is, its identity, its scope and its version. The first increment is the smallest of those, the declared scope and a check that it holds.

## Who owns what

PLANS owns planning mechanics: gaps, blocks, evidence relationships and the generic readiness semantics. CHANGES owns change mechanics. RELEASES owns release mechanics. PRIORITISES (earlier ROADMAPS) owns portfolio mechanics. Each works independently and no peer is a dependency; a consumer composes them, for example the PLANS readiness verdict on a Release Plan together with the RELEASES scope check. This PLAN deliberately does **not** implement generic plan readiness (an earlier draft of this PR did; that belongs to PLANS). Readiness, closure (ACT) and publication remain separate acts with their own authority.

## The move

Current truth: no kaal-releases on main. Intended truth: [10-intent](../../10-intent/intent.md) and [11-requirements](../../11-requirements/REQ1.md) with its permanent Case [TC1](../../11-requirements/REQ1.test.ts). This folder holds the delta:

- [gaps/GAP1](gaps/GAP1-release-scope-unproven.md): nothing checks that a Release scope holds. Target: REQ1.

## Cases

- **TC1** (permanent requirement Case, in the PLAN because it stays after the Change): runs the public command `kaal-releases scope <release-dir> <packages-dir>` on fixture Releases and checks the What: scope holds (exit 0); a package at another version, a missing package and a doubled package break it (exit 1, the package named); an unreadable Release or one without packages is UNKNOWN (exit 2). It imports nothing from other capabilities. It is RED because the command does not exist.
- **TC2** (change Case of GAP1, dies with the Change): reads the Observer's report for TC1; GREEN closes the gap, RED keeps it open, no report is UNKNOWN (skipped), per the Change Case standard.

## Status

PLAN only; no block, because the Case needs nothing from a supplier. DO needs this PLAN merged on main. Not here: scope negotiation, the Skill, packaging, any promotion, WIRE or publication (each needs Kai's go).
