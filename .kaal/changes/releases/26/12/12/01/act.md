# ACT - kaal-releases CHG5: a release's state is derived from the Cases that verify it

This retrospective covers [CHG5](../../../../../../../packages/kaal-releases/02-changes/CHG5/plan.md): the PLAN replan [#4948](https://github.com/Kai-Hacks-AI/KAAL/pull/4948) and the DO [#4995](https://github.com/Kai-Hacks-AI/KAAL/pull/4995), both on main. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

Replanning instead of extending the first DO paid off: the model (declared intent, derived state, a Case per role, the tag as permanent closure) was settled by the Owner and CPO before any code, so the second DO was small and every CPO finding was a precise evidence rule that turned straight into a negative witness. Keeping the checks file-only and the guid as the only reference made the standalone deployment (built Skill plus bundled SHARES, run from another directory) trivial to show.

## Learned

- Evidence semantics need to be stated per field, not per Case: a missing `onMain`, a missing commit identity and a Case whose execution did not succeed are all UNKNOWN, and only an established negative is RED. I had read "absent" as "not true" in two places.
- A result in an Observer report counts only with a successful execution; an incomplete discovery must not answer PASS while a proven closure still reads `closed`.
- A Release Case that is UNKNOWN must stay UNKNOWN through the Observer (skipped, not failed), so REL1's three Cases run only when the composition that observes releases asks and supplies the evidence.
- Do not restore a subtree from main with a blanket checkout while holding uncommitted edits: it silently reverted my command source once and cost a rewrite.

## Lacked

- CHANGES has not yet made `kind: change` required nor defined Change completion as the success of the Cases that verify it, so on real data every referencing Change is UNKNOWN; the pilot proves the mapping on fixtures only.
- TESTS and Engineering have not composed the run: producing the Observer report, supplying the tag list from Git (with the Release objects at the tagged commit), and wiring the state into the info row.
- REL1 has no real result yet: with no tag and no referencing Change the honest state is `not-started` or `unknown` depending on the supplied evidence.

## Longed For

One shared `status` standard derived from this pilot's evidence once a second capability has its own, and a Git read through HOSTS so the tag list does not have to be supplied.

## Closed

CHG5 is closed. The CHG5 debt markers in the approved `plan.md` name TC10 and TC22, now GREEN; they die with the Change. No WIRE, ruleset, tag, version stamp or publication was done or implied.
