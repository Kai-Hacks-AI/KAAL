---
id: CHG1
guid: 8eb6fc0c-4869-4ae5-a318-f39e0a466d77
---

# PLAN CHG1 - kaal-releases rc.0: a Release is closed only by GREEN blocks

## Why

KAAL's package release PLANs (BOOTS CHG9 #4111, PLANS CHG4 #4128) each carry a rule for when the Release is closed: UNKNOWN stays open, only GREEN closes, all blocks count. Each PLAN states it in prose and every new release PLAN would copy it. RELEASES owns that rule once, so a Release can be judged the same way for every package.

## The move

Current truth: no kaal-releases on main. Intended truth: [10-intent](../../10-intent/intent.md) and [11-requirements](../../11-requirements/REQ1.md). This folder holds the delta:

- [gaps/GAP1](gaps/GAP1-closed-release-unproven.md): nothing derives whether a Release is closed. Target: REQ1.

## The one Case

TC1 (change Case of GAP1) runs the public command `kaal-releases verdict <release-plan-dir> <observer-report.json>` on three fixture plans written by the Case itself: all blocks GREEN (closed, exit 0), one block UNKNOWN (open, exit 2) and no blocks (open, exit 2). It reads the Observer report (`kaal-tests/observer@1`) and imports nothing from TESTS, PLANS or CHANGES. It is skipped (UNKNOWN, the gap stays open) until the command exists, because the engineering gate refuses a RED Case.

## Boundaries

PLANS owns the PLAN artifact form; RELEASES adds only the closing rule and, later, scope negotiation. CHANGES owns the Change container and its delivery. ROADMAPS owns allocation across Releases (its own embryonic PLAN). Needs on others are stated as needs, not solutions.

## Status

PLAN only. No block yet: the Case needs nothing from a supplier. DO needs this PLAN merged on main. Not here: scope negotiation, the roadmap link, the Skill, packaging, any promotion, WIRE or publication (each needs Kai's go).
