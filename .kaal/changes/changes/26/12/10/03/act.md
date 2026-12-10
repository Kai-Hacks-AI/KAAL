# ACT - kaal-changes: the Change record `change.md`, with an opaque release pointer

This retrospective covers [CHANGES CHG8](../../../../../../../packages/kaal-changes/02-changes/CHG8/plan.md): the PLAN [#4633](https://github.com/Kai-Hacks-AI/KAAL/pull/4633), its amendments [#4692](https://github.com/Kai-Hacks-AI/KAAL/pull/4692) and [#4695](https://github.com/Kai-Hacks-AI/KAAL/pull/4695), and the DO [#4699](https://github.com/Kai-Hacks-AI/KAAL/pull/4699). It follows Kai's ruling of 12-10: CHANGES owns the format of the Change, PLANS owns `plan.md`, RELEASES owns the Release, and the consumer composes them.

## Liked

The boundary is small and stays small. `change.md` holds `id`, `guid` and an optional `release`; CHANGES carries the value as written, never validates or resolves it and imports no release capability, so a consumer may use a different release capability. The record has its own documented reader, `records(pkg)`, which BOOTS and the later CHG6 listing can use without composing anything. The Owner/CPO put it in one line on #4692: RELEASES owns the Release, CHANGES the Change, PLANS the Plan.

## Learned

- A PLAN that says "does not depend on" another Change must be checked against the Cases it names: TC18 read `release` through the CHG6 listing, which has no code yet. Amendment 1 gave the record its own reader instead of making one Change wait for the other.
- A fact the check did not report before can change what an existing Case accepts. TC3 verified the shape of the facts and had to accept REQ14 and a conforming package with a record (amendment 2). Look for existing Cases that enumerate rules before a check grows a new one.
- `tsc` was not run before the first push of the DO and found a type error CHANGES' Cases did not (the fact rule type lacked REQ14). Run the clean build with the pinned types before every DO push, as the CPO asked on CHG7.
- Reading the identity from the record means the plan of a Change with a record is not held to the `CHG<n>` form: it carries PLANS' own id.

## Lacked

No sweep: Changes C1 to C3, CHG4 and CHG7 have no `change.md` and are reported as REQ14 facts until each is next touched. The listing that reads `release` (CHG6) has its PLAN but no code. PLANS' own statement of what `plan.md` carries is theirs to make.

## Longed For

Promote CHG8 so BOOTS can read `release` from `main`. Then the CHG6 DO, which reuses `records`, and a later PLAN for the rest of the structure (the built `dist/AGENTS.md`, a command surface for the listing and for `records`).

## Closed

The Change is closed on its collector `kaal/engineering/kaal-changes-record`. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
