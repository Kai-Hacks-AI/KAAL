# C298 change

## Reason

The Owner's direction (2 Dec) puts Routing self-adoption next among the Judge strategies, and Kai's direction is that Controls provides the strategies and each capability implements them on top. The judge, `judgeMergeRoute`, is on main (F252, I57) with a short reference, but the reference says what the judge answers, not how a consumer adopts it. An agent in a capability cannot yet build a working Routing from the Skill alone.

## PLAN

1. Record I71, F279, A234 and the Cases T2123 to T2126, plain `.test.mjs`, RED now.
   - T2123 holds the section `Adopting it` in `references/merge-route.md`: the three activities (read, judge, act) said to be activities and not controls, and the three Controls that guard the workflow, each with its type, risk, evidence and verdict: Complete facts (preventive), Route gate (preventive, before the merge) and Route audit (detective, after the merge, reading what happened and not what was asked).
   - T2124 holds who owns what and the setup-agnostic wording: the library owns the judge and the guidance, the consumer owns the policy, reading the facts, the wiring and the acting, and platform mechanics come through the hosting layer. The reference names no capability, record, control or path.
   - T2125 holds the neighbours: `adapter.md` points to the section, SKILL.md is unchanged, and `merge-route.mjs` is unchanged with the one export.
   - T2126 holds that Routing is adopted standalone: an allowed direct route is compliant and not a finding (the judge answers PASS with no finding), a past direct merge is audit evidence and never edited, and Ratchet is named only as an independent strategy that a consumer may compose when it identifies reducible routing noncompliance. The reference prescribes no ratchet, no allowance baseline and no end at no direct route.
   - All four run GREEN against a scratch copy of the DO text, and mutations of each sentence above are caught.
2. `planned-red.json` lists T2123 to T2126. No script, workflow, flag or ruleset change.

## DO

Authorised by this PLAN once approved, in its collector: the new section in `references/merge-route.md` and one pointer line in `references/adapter.md`. Entries leave `planned-red.json` as each Case turns GREEN. Evidence in `change.md`: the package lane GREEN, the judge file unchanged, and the diff holding Markdown and Change files only.

## After this Change (not here)

- The capability that owns the routes raises its own Change: the policy of kinds that may merge directly, reading the facts through Hosting, wiring, acting. That is its composition and its WIRE, and the Owner's.
- A helper script for agents, only if a consumer demonstrates the need, follows the scripts layout.

## Not here

Any change to the judge, a helper script, a scanner, a baseline, a lane, a workflow, WIRE, flag, ruleset, promotion or publish.

## DO evidence

- `references/merge-route.md` has the new section `Adopting it`, and `references/adapter.md` has one pointer line to it. No script, judge, SKILL.md, workflow, flag or ruleset changed, and `merge-route.mjs` still has the one export.
- T2123 to T2126 are GREEN and their entries have left `planned-red.json`, which is empty.
- The package suite passes, and Engineering's lane over the tree shows no finding.
- The earlier text of F252's reference Case (T1919) still holds: the section names no workflow, repository, platform or capability.
