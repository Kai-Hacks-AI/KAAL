# C323 change

## Reason

The Owner decided on #3481 (2 Dec, two comments): ART (Accept RED, Reduce RED, Terminate RED) is a generic Controls strategy for test-driven development, independent of PDCA, of the kind of red, of the repository and of the delivery process; Controls owns the reusable ART Controls, each kind owner defines its application, each instance owner sees that its checks run, and Engineering consumes ART and maps it to its lifecycle. It is the fifth Control Strategy and gets the treatment the others get: a definition, reusable Controls, Cases, Skill guidance and practical adoption evidence. It has four applications, Planned RED, Accepted RED, Known RED and Regression RED, one strategy with distinct authorization contexts. Existing work has to be reconciled: Controls C239, C242 and C29 (#2451) and Defect C2 (#3467). Accepting that a Control fails is not accepting a Defect.

C239 said that allowed red is no strategy of its own and left the strategy lists of C234 and C238 at four. The Owner's decision of 2 Dec supersedes that sentence: the judge C239 added stays, and it is now Reduce.

## PLAN

1. Record I79, F299 (the guide), F300 (the two judges), F301 (it stands alone in the library), A245 and the Cases T2239 to T2244, plain `.test.mjs`, RED now (each fails by assertion).
   - T2239: `references/art.md` defines one strategy and its three Controls, each with type, risk, evidence and verdict, names the four applications and keeps accepting a Control failure apart from accepting a defect.
   - T2240: `art.md` says what is the adopter's, points to the shared list format, is reached from `red-cases.md` and `modes.md`, `SKILL.md` is unchanged, and no capability, record, path or platform is named.
   - T2241: `judgeAcceptStep`: no growth passes, authorized growth passes, unauthorized growth fails, an absent fact is UNKNOWN, a carried id is never asked again, a missing previous list or a list that is not unique plain ids is UNKNOWN.
   - T2242: `judgeTerminated`: a complete run with no red passes, outstanding reds fail in order, and an incomplete, malformed, duplicated or empty run or a Case that did not run to its assertion is UNKNOWN.
   - T2243: `scripts/lib/art.mjs` imports nothing, reads nothing, knows no reason, kind or platform, has exactly two exports, is imported by no other library and has no command line; `judgeRedRatchet` and the ratchet keep their exports.
   - T2244: both judges are pure and order free, and missing evidence is never a pass.
   - Run GREEN against a scratch copy of the DO text; each statement of the guide and each rule of the judges is caught under mutation (spelling, the three types, the absent fact, the carried id, Accept not judging the run, the empty scope, per list, the defect statement, the application names, the hosting layer, standing alone, a failed pointer, a changed guard, an extra export, an import, an unsorted answer).
2. `planned-red.json` lists T2239 to T2244. No script, workflow, flag, ruleset or wiring change in the PLAN.

## Reconciliation

| Record | What it holds | Under ART |
| --- | --- | --- |
| C239 (`judgeRedRatchet`, `red-cases.md`) | the ratchet over red Cases | **Reduce**, unchanged. Its sentence that allowed red is no strategy is superseded by the Owner (2 Dec). C234 and C238 lists return from four to five strategies, each by a narrow named amendment, not here. |
| C242 (`red-list.md`) | one list format, the kind of a list is its file | Unchanged. It is the format of every accepted list of every application. The meaning of `reference` is the application owner's. |
| C29 #2451 (`judgeAcceptance`, F200) | an accepted failing Control stays FAIL flagged ACCEPTED, with Defect, owner, reason, voided | The **Accepted RED** application, owned by Controls. It stays its own record, and the DO of C29 is not authorized by this PLAN. A narrow amendment of C29 follows: its list is a red list, adding to it is judged by Accept, resolved entries leave through Reduce, and `voided` is not a second lifecycle. |
| Defect C2 #3467 (accept list, `accept` script) | a Case that points at a recorded Defect, validated against the record | The **Known RED** application, owned by Defect. It keeps validating the Defect pointer and the runnable Case, and hands plain ids. Accepting a Control failure and accepting a Defect are two lists with two authorizations, and neither reads the other. |
| Planned RED and Regression RED | Change's lists | Defined by their owner. Controls states no PLAN and no promotion boundary: the authorization is a fact the consumer hands over. |

## Answers to Engineering (C64)

- The authorization fact is one answer per list, not per id. A list is judged for the ids it added relative to the last accepted list.
- An id the last accepted list already holds is carried and is never judged again. A promotion's carried ids are therefore not re-checked.
- Accept takes plain ids (`baseline`, `previous`) and the fact; Terminate takes `complete` and the observed Cases of the scope. The scope is the consumer's, and Controls knows none.

## DO

Authorized by this PLAN once approved, in the collector `kaal/controls/art-strategy`: `scripts/lib/art.mjs` (the two judges), `references/art.md`, one sentence in `references/red-cases.md` (one that names none of the words T1949 forbids) and one in `references/modes.md`. Entries leave `planned-red.json` as each Case turns GREEN. Evidence in `change.md`: the package lane GREEN, `red-ratchet.mjs` and `ratchet.mjs` unchanged, and the diff holding no change to an existing script.

## After this Change (not here)

- Practical adoption evidence, as for Ratchet in C140: agents apply ART with the library and the gate is judged by running it, with the same probe that observes use of the library. It follows by demand and is coordinated with C140, not repeated. ART is not Proven before it.
- The npmjs readiness row of ART (`readiness.md`, with C304) moves in the same pull request as the Change that moves it: Defined with this PLAN, Library with its DO.
- The strategy lists of C234 and C238, the amendment of C29 and the amendment of Defect C2 are each their own narrow Change.
- Testing runs all Cases and reports the actual outcomes without skipping or inverting (the Owner's words). Whether that settles how the ordinary Controls suite treats planned red is the Owner's and is not decided here.

## Not here

Any consumer's control, list or wiring, the rule that only a PLAN adds a Planned RED (Change's), Engineering's C64 mapping, a helper script, and any workflow, flag, ruleset, promotion or publish.
