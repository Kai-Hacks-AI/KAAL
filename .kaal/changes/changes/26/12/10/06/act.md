# ACT - kaal-changes: the object list `list [<kind>]` and the kind of an element

This retrospective covers [CHANGES CHG11](../../../../../../../packages/kaal-changes/02-changes/CHG11/plan.md): the PLAN [#4782](https://github.com/Kai-Hacks-AI/KAAL/pull/4782) carried onto a fresh collector as [#4852](https://github.com/Kai-Hacks-AI/KAAL/pull/4852), its amendment 1 [#4864](https://github.com/Kai-Hacks-AI/KAAL/pull/4864) and the DO [#4866](https://github.com/Kai-Hacks-AI/KAAL/pull/4866). It follows Kai's standard for every capability: `kaal-<capability> list [<kind>]`.

## Liked

One standard, small to say: with no kind the command lists every kind CHANGES owns, grouped; with a kind, that one; an unknown kind is an ERROR that names the valid ones; an empty list is a successful observation. A Gap is found by the `kind: gap` of its frontmatter wherever the package keeps it, so a Gap that no Change holds yet is listed with `change` null: the Gap comes first and may stay open indefinitely. `changes()` and `openChanges()` were left alone, so the CHG6 delivery semantics (from the Gaps' own Test Cases, a Change with no Gap UNKNOWN, no Block counted) carry over unchanged.

## Learned

- Kind and type are two words: the kind is the artifact class, the type the variant within a kind. The first draft said no kind has variants, which CHG12 made wrong the day after (the kind `change` has normal, standard and emergency). State the relationship rather than its absence.
- A recorded semantic debt goes stale: CHG6 amendment 3 settled what CHG6 amendment 2 had recorded, and the PLAN still carried the old note until review. Re-read old debt notes when carrying a PLAN.
- Carrying an approved PLAN onto a fresh collector kept the review done; the narrow reconciliations went into the open PR instead of a new amendment.

## Lacked

Where a package keeps a Gap that no Change holds is the CTO's storage decision; the list only asks for the frontmatter. SHARES has no observation result kind, so `list` still uses a completed judgement with a counting conclusion (recorded SHARES product debt).

## Longed For

Promote CHG11. CHG11 and CHG13 both edit the command, the Skill and the requirements index, so the second promotion must keep the other's `verify standard sync` and `list [<kind>]`: SYNC first, change second, and no merge that combines both sides by hand outside a reviewed change.

## Closed

The Change is closed on its collector `kaal/engineering/kaal-changes-list-kinds-2`. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
