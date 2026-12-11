---
id: PLN13
guid: a3392a8f-515a-4da0-9c5a-083293377e84
---

# PLAN CHG13 - kaal-changes: the second standard change, `sync`

## Why

Kai (12-11): CHANGES owns the types of a Change and every standard template ships with its own verifier. CHG12 brings the first, `wire`. A SYNC, the merge of main into a collector, is the second standard change and the mirror of `wire`: where a WIRE copies content already on main into a governed space, a SYNC brings the current content of main into a collector and changes nothing main does not hold. Today the route check can only refuse a SYNC, because it carries paths (`.github/`) that a delivery other than `wire/*` may not touch (#4844 shows it). With a verifier of its own, a SYNC can be judged by content, and routing it is then RELEASES' and Engineering's decision. Kind and type keep their meaning: the kind is the artifact class, the type the variant within it.

## The move

Current truth: the only standard template CHANGES knows is `wire` (CHG12), and a SYNC has no verifier. Intended truth: [REQ25](../../11-requirements/REQ25.md), the command `kaal-changes verify standard sync --base <dir> --head <dir> --main <dir>`.

- [GAP1](gaps/GAP1-a-sync-cannot-be-verified.md) targets REQ25. The target Test Case [TC38](../../11-requirements/TC38.test.ts) sits beside the requirement and is RED at this PLAN (the planned RED). The change Test Case [TC39](gaps/TC39.test.ts) verifies the Gap's own delta and dies with the Change.
- No Block belongs to this Change.

## What is part of it, and what is not

- **The rule of `sync`.** Every path on which the head differs from the base must end up exactly as on main: a file added or changed equals main's file at the same path in content and executable bit, and a removed path is absent from main. The three trees are the collector before the SYNC (base), after it (head) and main. A SYNC may leave a path untouched and one that changes nothing passes. No governed space and no `changes.conf` apply: the content of main is the authority, so there is nothing for a delivery to grant itself.
- **A deletion is main's, or it is not a SYNC (CPO review).** Ending up as main is not enough for a removal: a collector may hold files main never had, and removing them is independent work, not an incoming deletion of main. The command therefore takes the common ancestor (`--ancestor <dir>`, the tree both sides forked from, evidence the consumer supplies from Git): a removal passes only when the ancestor held the path and main no longer does; a path the ancestor did not hold FAILs; with no ancestor a removal is UNKNOWN. How a consumer finds the ancestor is the CTO's design and not decided here.
- **SYNC first, change second (Kai, 12-11).** Where a path conflicts, the SYNC takes main's version, and the collector's own content is then re-applied as a normal change (an amendment) with its own review. Merging a conflicted path by combining both sides is not a SYNC: it fails the verifier and names the path. The real case is [#4844](https://github.com/Kai-Hacks-AI/KAAL/pull/4844), where `command.md` and the requirements index combine both sides: `verify standard sync` gives FAIL naming both paths, and TC38 holds that scenario.
- **The verdict.** PASS (0) when every changed path is as on main, `detail.mirrored`; FAIL (1) naming each path in `detail.failed`; UNKNOWN (2) for a symlink or a submodule among the changed paths (a retargeted link included, read without following it) or an unreadable tree; ERROR (3) for a wrong invocation. UNKNOWN is never PASS. Conformance is not an authorization.
- **After CHG12.** This PLAN stands on CHG12 (the types, the command `verify standard`, the check of a template name). Its DO starts when CHG12 is on main in this collector. The first step of the DO, as for CHG11, is a narrow PLAN amendment 1 that names `sync` beside `wire` in REQ22 and TC32 (the template CHANGES knows), in the `verify standard` section of the command component and in the Skill and help; the amendment lands before any code.
- **Branch-blind.** CHANGES does not know a SYNC branch. RELEASES owns the routes.

## Needs, not decided here

ENGINEERING and RELEASES: route a SYNC (a merge of main into a collector) to the standard change `sync`, supply the checked-out trees (the base, the head and main, and the common ancestor where a removal is to be judged) and wire the row; making it a required check is a ruleset and needs the Owner's go. Until then a SYNC that brings paths outside the route stays blocked, as #4844 is.

## Out of scope

The standard change `plan`, the emergency change, a template registry, any WIRE, ruleset or publication, the required check, and the routing of a SYNC.

## Amendment 1 (CPO review of the carried PLAN, narrow, before the DO)

The tree wording and the template references are aligned: the command reads three trees, the base, the head and main, and a fourth, the common ancestor, which is optional and which a removal needs (REQ25 states it). The templates CHANGES knows are `wire` and `sync` together: REQ22 names both, the fact of the check says `a template of CHANGES (wire or sync)`, and TC32 holds that `sync` is known and an unknown template is still reported. The command component and the Skill name `verify standard sync` beside `verify standard wire`. No other Case, requirement or Gap changes; the TC32 scenario for `sync` and its new wording are RED at this amendment.
