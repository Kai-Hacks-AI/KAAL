---
id: CHG1
guid: 8eb6fc0c-4869-4ae5-a318-f39e0a466d77
---

# PLAN CHG1 - kaal-releases rc.0: a Release is ready only when all blocks are GREEN

## Why

KAAL's package release PLANs (BOOTS CHG9 #4111, PLANS CHG4 #4128) each carry a rule for when the Release is ready: UNKNOWN stays open, only GREEN counts, all blocks count. Each PLAN states it in prose and every new release PLAN would copy it. RELEASES owns that rule once, so release readiness is judged the same way for every package. Readiness is only a verdict: closing the release PLAN (ACT) and publishing are separate acts with their own authority, and a ready verdict authorizes neither.

## The move

Current truth: no kaal-releases on main. Intended truth: [10-intent](../../10-intent/intent.md) and [11-requirements](../../11-requirements/REQ1.md). This folder holds the delta:

- [gaps/GAP1](gaps/GAP1-release-readiness-unproven.md): nothing derives whether a Release is ready. Target: REQ1.

## The one Case

TC1 (change Case of GAP1) runs the public command `kaal-releases verdict <release-plan-dir> <observer-report.json>` on four fixture plans written by the Case itself: all blocks GREEN (ready, exit 0), one block RED (not ready, exit 1, the observed failure named), one block UNKNOWN (not ready, exit 2) and no blocks (not ready, exit 2). RED is exercised first, so the Case does not only show the open-by-missing-evidence path. It reads the Observer report (`kaal-tests/observer@1`) and imports nothing from TESTS, PLANS or CHANGES. It is RED because the command does not exist.

## Boundaries

PLANS owns the PLAN artifact form; RELEASES adds only the closing rule and, later, scope negotiation. CHANGES owns the Change container and its delivery. ROADMAPS owns allocation across Releases (its own embryonic PLAN). Needs on others are stated as needs, not solutions.

## Status

PLAN only. No block yet: the Case needs nothing from a supplier. DO needs this PLAN merged on main. Not here: scope negotiation, the roadmap link, the Skill, packaging, any promotion, WIRE or publication (each needs Kai's go).
