# ACT - kaal-changes: the types of a Change, and the standard change `wire`

This retrospective covers [CHANGES CHG12](../../../../../../../packages/kaal-changes/02-changes/CHG12/plan.md): the PLAN [#4833](https://github.com/Kai-Hacks-AI/KAAL/pull/4833), its amendment 1 [#4839](https://github.com/Kai-Hacks-AI/KAAL/pull/4839) and the DO [#4835](https://github.com/Kai-Hacks-AI/KAAL/pull/4835).

## Liked

Kai's frame made one coherent view: a Change has a type (normal, standard, emergency), and a WIRE is a standard change and only that. `kaal-changes verify standard wire --base <dir> --head <dir>` reads two trees and nothing else, so any consumer can run it, and the governed space comes from the `changes.conf` of the base, never of the delivery. Every standard template ships with its own verifier, and a type or template without one is UNKNOWN, never PASS.

## Learned

- A comparison that digests a link as empty hides a retargeted symlink. Compare what a link points at, without following it, and let the governed-space boundary decide before the link rule: outside the space it is FAIL, inside it is UNKNOWN.
- A Test Case scenario added during a DO needs a narrow PLAN amendment first, even when the CPO review asks for it. The scenario was added on the DO first and the amendment followed; the amendment went in right after, with identical lines, so the merge was clean. Raise the amendment first next time.

## Lacked

`.github/.kaal/config/changes.conf` is not on main, so no space exists yet; it is Engineering's normal Change plus a separately authorized WIRE. Until then the type check cannot be required. How a symlink or a submodule is read in a checkout is stated by the command; enforcement design is the CTO's.

## Longed For

Promote CHG12, then Engineering binds `wire/*` to `standard:wire` and supplies the trees. Conformance is not authorization: the Owner's authorization of what is wired stays separate. The standard change `plan` and a real emergency verifier are later Changes.

## Closed

The Change is closed on its collector `kaal/engineering/kaal-changes-standard-wire-plan`. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
