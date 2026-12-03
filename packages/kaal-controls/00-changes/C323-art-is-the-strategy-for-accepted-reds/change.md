# C323 change

## Reason

The Owner decided on #3481 (2 Dec, two comments): ART (Accept RED, Reduce RED, Terminate RED) is a generic Controls strategy for test-driven development, independent of PDCA, of the kind of red, of the repository and of the delivery process; Controls owns the reusable ART Controls, each kind owner defines its application, each instance owner sees that its checks run, and Engineering consumes ART and maps it to its lifecycle. It is the fifth Control Strategy and gets the treatment the others get: a definition, reusable Controls, Cases, Skill guidance and practical adoption evidence. The four kinds in use, Planned RED, Accepted RED, Known RED and Regression RED, are four applications of the one strategy, not four strategies, and Controls hardcodes none of them (handover of 2 Dec). Existing work has to be reconciled: Controls C239, C242 and C29 (#2451) and Defect C2 (#3467). Accepting that a Control fails is not accepting a Defect.

C239 said that allowed red is no strategy of its own and left the strategy lists of C234 and C238 at four. The Owner's decision of 2 Dec supersedes that sentence: the judge C239 added stays, and it is now Reduce.

## PLAN

1. Record I79, F299 (the guide), F300 (the two judges), F301 (it stands alone in the library), A245 and the Cases T2239 to T2244, plain `.test.mjs`, RED now (each fails by assertion).
   - T2239: `references/art.md` defines one strategy and its three Controls, each with type, risk, evidence and verdict, names no kind of red, says that every kind has its own list, owner and authorization, keeps accepting a Control failure (it stays FAIL, flagged ACCEPTED, and covers only the failure named) apart from a defect, says that Cases own their references and that every Case runs and a red stays red.
   - T2240: `art.md` says what is the adopter's, points to the shared list format, is reached from `red-cases.md` and `modes.md`, `SKILL.md` is unchanged, and no capability, record, path or platform is named.
   - T2241: `judgeAcceptStep`: no growth passes, authorized growth passes, unauthorized growth fails, an absent fact is UNKNOWN, a carried id is never asked again, a missing previous list or a list that is not unique plain ids is UNKNOWN.
   - T2242: `judgeTerminated`: a complete run with no red passes, outstanding reds fail in order, and an incomplete, malformed, duplicated or empty run or a Case that did not run to its assertion is UNKNOWN.
   - T2243: `scripts/lib/art.mjs` imports nothing, reads nothing, knows no reason, kind or platform, has exactly two exports, is imported by no other library and has no command line; `judgeRedRatchet` and the ratchet keep their exports.
   - T2244: both judges are pure and order free, and missing evidence is never a pass.
   - Run GREEN against a scratch copy of the DO text; each statement of the guide and each rule of the judges is caught under mutation (spelling, the three types, the absent fact, the carried id, Accept not judging the run, the empty scope, per list, a kind named in the guide, the FAIL flagged ACCEPTED statement, the defect statement, reverse relation, no skip, the hosting layer, standing alone, a failed pointer, an extra export, an import, an unsorted answer).
2. `planned-red.json` lists T2239 to T2244. No script, workflow, flag, ruleset or wiring change in the PLAN.

## Reconciliation

| Record | What it holds | Under ART |
| --- | --- | --- |
| C239 (`judgeRedRatchet`, `red-cases.md`) | the ratchet over red Cases | **Reduce**, unchanged. Its sentence that allowed red is no strategy is superseded by the Owner (2 Dec). C234 and C238 lists return from four to five strategies, each by a narrow named amendment, not here. |
| C242 (`red-list.md`) | one list format, the kind of a list is its file | Unchanged. It is the format of every accepted list. The meaning of `reference` is the kind owner's. |
| C249 (the red-list reader) | a strict reader of a list | The way a consumer reads a list before it hands plain ids to the Controls. Controls' judges read no list. Consumption is the consumer's, coordinated with Engineering C64 and Change C318 at the maturity the consumer really needs. |
| C29 #2451 (`judgeAcceptance`, F200) | an accepted failing Control stays FAIL flagged ACCEPTED, with Defect, owner, reason, voided | The Accepted RED kind, owned by Controls, the only kind Controls owns. The Control remains FAIL, flagged ACCEPTED, the acceptance never makes a pass, and it covers only the failure named. C29 keeps its record and its DO is not authorized by this PLAN. A narrow amendment follows: its list is a red list, adding to it is judged by Accept, resolved entries leave through Reduce, and `voided` is not a second lifecycle. No competing acceptance model is introduced. |
| Defect C2 #3467 (accept list, `accept` script) | today the list that conflates a defect that is known with a failure that is accepted | Resolved as two things. The Known RED kind is a list of Cases on main that point at Defects, and the observed outcome of the Case is the state: the stored Defect status goes, and so does any reverse list of Cases in a Defect record (Cases own their references and the reverse is computed). The acceptance of a Control failure is C29's. Defect C2 keeps validating the pointer and the runnable Case and hands plain ids; its wording of "accept" is amended by Defect in its own narrow Change. |
| Change C318 #3700 (shared red-list migration) | the move of the lists to one schema | Unchanged by this PLAN. It needs C249 and Engineering C64 on main. No preventive Control is disabled for the migration, and UNKNOWN stays visible throughout. |
| Engineering C64 #3481 and C65 (composition) | RED judgement and RED-list composition | Engineering's mapping of ART onto its lifecycle, in its own Changes (amendment #3728). Controls does not name that lifecycle. |
| Parked `.red.mjs` Cases and skip mechanisms | Cases that are not run, and an ordinary suite that skips planned reds | Not carried. See the transition below. |

## Kinds in use, and who owns them

These are the owners the Owner named. They are recorded here, in the Change, and not in the library: Controls names no kind.

| Kind | Owner | Scope |
| --- | --- | --- |
| Planned RED | Change | Cases introduced in the development of a Change; the register `planned-red.json` is in the Change folder |
| Accepted RED | Controls | the explicit mitigation of a failing Control under CARE |
| Known RED | Defect | Cases that show an established Defect, listed on main |
| Regression RED | Change | previously satisfied product contracts explicitly permitted to regress, admitted only by an explicit authorization at the boundary where work reaches main |

## Transition away from `.red.mjs` and skipping

The Owner's rule: `npm test` runs every Case and reports the actual outcomes. RED stays RED. Nothing skips a planned red, nothing inverts an outcome in the runner, there is no special file suffix for a red, and UNKNOWN is never an acceptable failure. Controls judges the observed outcomes against the declared lists, and Testing decides nothing about whether a failure is allowed. Each step is its own Change by its owner, and none of them is done here:

1. **Testing**: the runner reports observed outcomes only (no skipping, no inversion). Owner: Testing.
2. **Change**: a Case is added in its permanent place as `.test.mjs` in the PLAN, the register is in the Change folder, and there is no rename from `.red.mjs`. Owner: Change, with Engineering's mapping.
3. **Defect**: the Cases that show a Defect are `.test.mjs` on main and listed; the stored status and the reverse lists go. Owner: Defect.
4. **Controls' own suite**: the ordinary Controls suite stops skipping planned reds and its planned-red files follow the one list format; this belongs to the conversion of the registers, which waits for the Owner's go. Owner: Controls.
5. **Engineering**: C64 and C65 consume the Controls and supply the authorization fact, the scope and the complete flag.

The ordering and the maturity needed at each boundary are for the CTO to return with the promotion queue.

## Answers to Engineering (C64)

- The authorization fact is one answer per list, not per id. A list is judged for the ids it added relative to the last accepted list.
- An id the last accepted list already holds is carried and is not judged again by Accept, and only while what it was authorized for (its reference or scope) is unchanged. The consumer, who knows that context, leaves an id whose authorization context changed out of `previous`, so it counts as added and needs the fact again. Generic ART knows no kind and checks no context. A promotion's carried ids are therefore not re-checked as long as their authorization stands.
- Accept takes plain ids (`baseline`, `previous`) and the fact; Terminate takes `complete` and the observed Cases of the scope. The scope is the consumer's, and Controls knows none.

## DO

Authorized by this PLAN once approved, in the collector `kaal/controls/art-strategy`: `scripts/lib/art.mjs` (the two judges), `references/art.md`, one sentence in `references/red-cases.md` (one that names none of the words T1949 forbids) and one in `references/modes.md`. Entries leave `planned-red.json` as each Case turns GREEN. Evidence in `change.md`: the package lane GREEN, `red-ratchet.mjs` and `ratchet.mjs` unchanged, and the diff holding no change to an existing script.

## After this Change (not here)

- Practical adoption evidence, as for Ratchet in C140: agents apply ART with the library and the gate is judged by running it, with the same probe that observes use of the library. It follows by demand and is coordinated with C140, not repeated. ART is not Proven before it.
- The npmjs readiness row of ART and the fixed inventory behind it (F288, A240's `readiness.md` and Cases T2149 to T2152, which list the Controls library and seven strategies) are extended by the Change that moves ART, in the same pull request, and C304's own record names this as its follow-on obligation. Sequence: C304 (#3733) is not yet on main. This PLAN touches neither `readiness.md` nor those Cases. The DO of this Change follows C304's promotion; if C304 is not on main when the DO lands, the extension waits for the first Change that lands after both, so that no row or Case is added to a collector that holds neither. Defined moves with the PLAN's promotion and Library with the DO's.
- The strategy lists of C234 and C238, the amendment of C29 and the amendment of Defect C2 are each their own narrow Change.
- The ordinary Controls suite's treatment of planned red: the Owner's rule of 2 Dec settles it in principle (no skipping), and the conversion is step 4 of the transition, which waits for the Owner's go.

## Not here

Any consumer's control, list or wiring, the rule that only a PLAN adds a Planned RED (Change's), Engineering's C64 mapping, a helper script, and any workflow, flag, ruleset, promotion or publish.

### Done (DO)

`scripts/lib/art.mjs` holds `judgeAcceptStep` and `judgeTerminated`, and `references/art.md` guides ART. `red-cases.md` and `modes.md` each gained one sentence that leads to it; `SKILL.md` is unchanged. T2239 to T2244 are GREEN, so their entries leave `planned-red.json`, which is now empty. The package suite passes (180 of 180). `red-ratchet.mjs` and `ratchet.mjs` are unchanged and the diff changes no existing script.

Still owed by this Change and not in this pull request: the ART row of the readiness view and the extension of F288 and Cases T2149 to T2152. C304 is on main (#3733) but this collector does not hold it yet, so the files are not here. They are added after a SYNC of main into the collector, in a narrow follow-up before the promotion.

