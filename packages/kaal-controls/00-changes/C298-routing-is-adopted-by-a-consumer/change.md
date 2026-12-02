# C298 change

## Reason

The Owner's direction (2 Dec) puts Routing self-adoption next among the Judge strategies, and Kai's direction is that Controls provides the strategies and each capability implements them on top. The judge, `judgeMergeRoute`, is on main (F252, I57) with a short reference, but the reference says what the judge answers, not how a consumer adopts it. An agent in a capability cannot yet build a working Routing from the Skill alone.

## PLAN

1. Record I71, F279, A234 and the Cases T2123 to T2126, plain `.test.mjs`, RED now.
   - T2123 holds the section `Adopting it` in `references/merge-route.md`: the three controls in order, what each guards, the evidence, that UNKNOWN allows nothing.
   - T2124 holds who owns what and the setup-agnostic wording (portability): Controls, consumer and Hosting, and no capability, record, control, path or package named.
   - T2125 holds the neighbours: `adapter.md` points to the section, SKILL.md is unchanged, and `merge-route.mjs` is unchanged with the one export.
   - T2126 holds the ratchet recipe in the reference, and runs it: FAIL findings turned into plain ids, judged by `judgeRun` against a baseline that only shrinks.
   - All four run GREEN against a scratch copy of the DO text, and each of these mutations is caught: a control removed from the order, the guard sentence missing, the UNKNOWN sentence missing, the Hosting sentence missing, a path named, the adapter pointer missing, the ratchet sentence missing, and the sentence that a new id fails.
2. `planned-red.json` lists T2123 to T2126. No script, workflow, flag or ruleset change.

## DO

Authorised by this PLAN once approved, in its collector: the new section in `references/merge-route.md` and one pointer line in `references/adapter.md`. Entries leave `planned-red.json` as each Case turns GREEN. Evidence in `change.md`: the package lane GREEN, the judge file unchanged, and the diff holding Markdown and Change files only.

## After this Change (not here)

- The capability that owns the routes raises its own Change: the policy of kinds that may merge directly, reading the facts through Hosting, wiring, acting, and the baseline of today's direct merges in the red-list format. That is its composition and its WIRE, and the Owner's.
- A helper script for agents, only if a consumer demonstrates the need, follows the scripts layout.

## Not here

Any change to the judge, a helper script, a scanner, a baseline, a lane, a workflow, WIRE, flag, ruleset, promotion or publish.
