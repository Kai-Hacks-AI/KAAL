---
id: PLN11
guid: aee8a7b6-ab80-41aa-b1a1-4512c0808609
---

# PLAN CHG11 - kaal-changes: `list <kind>`, the object lists of CHANGES

## Why

Kai (12-10): every capability lists the objects it owns the same way, `kaal-<capability> list [<kind>]`. With no kind it lists every kind the capability owns, grouped by kind; an unknown kind is an ERROR that names the valid kinds; and, if the frontmatter is right, it is a simple lookup. A **kind** is the artifact class (change, gap, plan, block); a **type** is a variant inside one kind (a standard, normal or emergency change) and appears in frontmatter only where a kind has variants. CHANGES owns two kinds: Change and Gap (PLANS owns Plan and Block, RELEASES owns Release). The `list` of [CHG9](../CHG9/plan.md) takes the package as its positional argument and lists Changes only.

## The move

Current truth: there is no `list` on main; CHG9 delivers `list [package]` for Changes. Intended truth: [REQ20](../../11-requirements/REQ20.md) (the command and its kinds) and [REQ21](../../11-requirements/REQ21.md) (an element states its kind), and the command component.

- [GAP1](gaps/GAP1-list-has-no-kind.md) targets REQ20, [GAP2](gaps/GAP2-elements-do-not-state-their-kind.md) targets REQ21. The target Test Cases [TC28](../../11-requirements/TC28.test.ts) and [TC29](../../11-requirements/TC29.test.ts) sit beside their requirements and are RED at this PLAN (the planned RED). The change Test Cases [TC30](gaps/TC30.test.ts) and [TC31](gaps/TC31.test.ts) verify each gap's own delta directly and die with the Change.
- No Block belongs to this Change: a Gap has no intrinsic relationship to a Block, and Blocks are PLANS'.

## What is part of it, and what is not

- **The standard.** `kaal-changes list [<kind>] [--package <dir>] [--report <file>] [--open]`: the package moves from the positional argument to `--package` (default: the current folder), so that the positional is the kind. The kinds are `change` and `gap`. No kind lists both, grouped in `detail.changes` and `detail.gaps`; a kind lists only its own. An unknown kind is ERROR (exit 3) and names the valid kinds; `help` names them too. Everything else of CHG9 stays: an empty list is a successful observation (exit 0), a location that is not a readable folder is ERROR, delivery of a Change is derived from the report.
- **Gaps are listed whether or not a Change holds them.** A Gap entry has `id`, `guid`, `kind`, `change`, `folder` and `targets`. The list finds a Gap by its `kind: gap` frontmatter, a simple lookup, wherever the package keeps it: `change` is the id of the Change whose folder holds it, `null` for an identified Gap that no Change has taken up. Gap first, Change second: a Gap may stay without a Change indefinitely, and the list shows it. Where such a Gap is stored is the CTO's storage decision and is not made here. `--open` filters the Changes and leaves the Gaps.
- **Kind in the frontmatter.** `change.md` carries `kind: change` and a Gap carries `kind: gap`. The listing reads it; where it is absent (every Change and Gap that exists today) the kind comes from the place, `change.md` or the legacy `plan.md` for a Change and `gaps/` for a Gap. No sweep of older elements. The check reports a fact (REQ21) only where `kind:` is present and names a kind other than the place does.
- **Kind and type.** The kind is the artifact class and the type the variant within a kind. The kind `change` has the types normal, standard and emergency (CHG12, REQ22) and the kind `gap` has none; this Change introduces no type, and the listing reads and carries the kind and does not interpret the type.
- **Needs, not decided here.** `kaal-boots` may later compose the lists of several capabilities (Kai: later, not now); `plan` and `block` kinds are listed by PLANS.

## Invariants this PLAN keeps

- A Change closes one to n Gaps: no Gap, no Change. A Test Case verifies Gaps, never a Change, and a requirement Test Case is no substitute for the Gap's own. The delivery of a Change is derived when all its Gaps are GREEN in the evidence; it is never declared and never verified directly. `list` shows `delivered` as derived and states no status of its own.
- A Gap states no readiness and no Block: it declares `id`, `guid`, `kind` and `targets` only. Cross-capability negotiation may reference a Gap from a Block, which is PLANS' to state, and implies no commitment.
- The listing still carries what CHG6 gave it (REQ9, as settled by CHG6 amendment 3): `delivered` is derived from the Test Cases of the Change's own Gaps alone, a Change with no Gap is UNKNOWN, and the listing counts no Block. The semantic debt recorded in CHG6 amendment 2 is obsolete and not carried here.

## Reconciling CHG9

REQ20 supersedes the `[package]` positional of REQ16. REQ16, its Test Case TC20 and the CHG9 command component name the old usage. The DO starts when CHG9 is on main; its first step is a narrow PLAN amendment 1 that retargets REQ16, TC20 and the command component to the new usage, so that no Test Case of the package is left asserting the superseded form.

## Out of scope

Listing Blocks, Plans or Releases, a combined list across capabilities, the active Change, any WIRE, ruleset or publication.

## Amendment 1 (narrow, before the DO)

CHG9 delivered `list [package]`; the standard moves the package to `--package`. The Cases and texts that name the old usage follow it: [REQ16](../../11-requirements/REQ16.md) names `list [<kind>] [--package <dir>] ...`, [TC20](../../11-requirements/TC20.test.ts) and CHG9's change Test Case TC23 call `list --package <dir>` instead of `list <dir>`, and the readiness record shows the new call; the command component already states it. Nothing else about what these Cases verify changes: the same observations, the same exits. They are RED at this amendment (the command still takes the package as a positional argument) and the DO turns them GREEN with TC28 to TC31. The DO also inherits the delivery semantics of CHG6 amendment 3 and counts no Block.
