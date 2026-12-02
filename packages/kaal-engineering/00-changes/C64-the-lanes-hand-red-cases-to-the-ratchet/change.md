# C64 change

## Design

### (a) Lanes hand observations, not exit codes

One pure adapter, `observe(report) -> { complete, observed }`, in `engineering/placement/lane/`. `report` is what Testing's runner already returns (`runCases`: `report.execution.complete`, and for each test an `id` and an `actual`). `observed` is a list of `{ id, state }`, `state` one of RED, GREEN, UNKNOWN as `judgeRedRatchet` requires; a Case that did not run to its assertion stays UNKNOWN, an incomplete run gives `complete: false`. The adapter judges nothing and knows no allowance. The Case id is the id Testing already gives (the placement lane's `caseOf`); the DO keeps ids unique within a run and reports a duplicate as it is, so the judge answers UNKNOWN.

The composition, one module in Engineering, is `compose(report, { baseline, previous, judgeRedRatchet })`: it calls `observe`, passes the four inputs to the judge it is handed (injected, as Release's `hold Act` takes it; no KAAL-to-KAAL dependency) and returns the judge's answer unchanged. It fails closed when the judge is absent.

**First slice, the Engineering lane only.** The placement lane already holds a report and the planned reds of the Change records, so it is the one lane that can hand over now: `baseline` is the planned ids (`planned-red.json` of every open Change, as `changesOf` reads them). The other lanes pass an empty `baseline` once they hand a report over, so a run with no red is PASS exactly as the exit code says, and any red or UNKNOWN is blocked. They cannot hand over until their runner returns a report: Workspaces and Acceptance go through `evidence.mjs`, Hosting and Guard through their own commands. That is Testing's exit-code work (testing/C85, blocked on Release B6) and Hosting's, not decided here; this Change names the dependency and does not build it.

Whether the verdict blocks or only reports is Release's slice and the Owner's go. This composition returns the verdict and never exits on it.

### (b) What `previous` is

`previous` is the baseline of the pull request's base as Git data, never read from the head. `baseline` is the head's. `judgeRedRatchet` calls growth `baseline` minus `previous`. The composition builds `previous` by the kind of pull request:

| Kind | `previous` | Why |
| --- | --- | --- |
| ordinary (DO, ACT, hotfix, WIRE) | the base tip's baseline | red only goes down |
| PLAN (and PLAN amendment) | the base tip's baseline plus the ids this pull request adds (the head's list minus the base's), only when Change's judge (`judgeRedAdded`, change/C274, injected) answers PASS for the phase | the one phase where red may grow; Change's judge names no ids and takes the phase as an input, so Engineering computes the added ids and Change judges whether the phase may add them (the phase source is open, see engineering/C65) |
| SYNC (a merge of main, or of a collector, into a collector, hotfix or wire branch) | the union of the base tip's baseline and the source tip's baseline | each side was already approved where it landed; a red in the merge that is on neither side is growth and blocks |
| promotion (collector into main) | the base tip's baseline (main) plus the collector's accepted, known and regression ids; never its planned ids | those three kinds grew through a PLAN and sit next to their control, defect or element, so main takes them; planned never reaches main |

**Zero planned red on a promotion (Kai).** A red may go into a collector and never into main. So a promotion also requires the head's planned baseline to be empty: the answer of the composition for a promotion is blocked, with reason `planned-red-on-promotion`, whenever the head holds any planned id, whatever `previous` says. A collector with any planned red cannot promote. The ratchet itself never learns this; it is the composition's rule for the kind.

The kind of a pull request comes from Git data of the pull request (the base ref and whether the head is a merge commit whose second parent is the source), not from its title or body. Whether a phase may add is Change's answer. Where the kind cannot be established, the composition answers UNKNOWN and blocks.

### Where each kind sits (Kai, 30 Nov)

Every `<kind>-red.json` grows only through a PLAN. `baseline` is the union of the lists of the four kinds, each read where it sits:

- **planned** sits in the Change folder (`planned-red.json`) and never reaches main.
- **accepted** sits next to its control and grows through a PLAN.
- **known** sits next to its defect (`15-defects`) and grows through a PLAN.
- **regression** is found in a Change, accepted with the strictest bar, then moved to the element it concerns. While it is in the Change folder it counts as planned, so it cannot promote until it has moved.

The first slice reads only the planned lists. The other three are read by the same composition once each owner's control hands its list over; where they sit is the owner's, and this Change reads no list that is not handed to it.

### Open questions, not decided here

1. **Decided (Kai, 30 Nov): a promotion does not re-check carried ids.** "Past is past, we fall forward." The table lets main take the collector's accepted, known and regression ids as they are, because the collector's own pull requests were judged one by one.
2. (Closed, Kai 30 Nov) The WIRE question is dropped: the source Change owns the red-first Cases, a WIRE installs what main already holds, and drift verifies the installation. No WIRE carries red. See engineering/C65.
3. **Who sets the blocking switch** per lane (`flags.json` row or Release's route). Engineering owns `flags.json`; Release owns the slice. Not before the Owner's go.

## New Cases

All three are RED in this PLAN (`.red.mjs`), one per commit.

- **T1955 (F258).** `observe` maps a report to `{ complete, observed }`: an incomplete execution gives `complete: false`; a Case that did not run to its assertion is UNKNOWN; RED and GREEN stay as they are; and `compose` returns the judge's answer unchanged and answers blocked when no judge is handed over.
- **T1956 (F259).** `previousBaseline` for each kind: ordinary is the base's baseline; PLAN is the base's plus the ids this pull request adds, which Engineering computes by comparing the head's entries with the base's by id and reference (a new entry, or an entry whose reference changed, is added), and only when Change's judge passes the phase (Change's judge authorises the phase and returns no ids); SYNC is the union of both sides and an id on neither side is growth; promotion is main's baseline plus the collector's accepted, known and regression ids, never planned; an unestablished kind is UNKNOWN.
- **T1965 (F259, clause 3).** Outside a PLAN, newly accepted entries block. `previousBaseline` compares the head's entries with the base's by id and reference; an entry not on the base and not carried from an eligible source, including one whose reference changed with its id unchanged, blocks with `red-grew-outside-plan` for ordinary, DO and ACT pull requests, and for a SYNC or promotion that carries nothing eligible for it. `previous` stays the base's baseline. The plain-id ratchet cannot see a changed reference, so this runs before `previous` is handed to the judge. Composition contract with Change: Engineering supplies `{kind, phase, before, after}` to `judgeRedAdded`; Change's answer authorises the phase and returns no ids; Engineering does the comparison.
- **T1967 (F259, clause 4).** Propagation is not growth. A SYNC carrying the source side's entries unchanged passes; a SYNC whose head has an entry the source lacks, or with the source's id and another reference, blocks. A promotion carrying the collector's accepted, known or regression entries unchanged passes; one with a new pair, a reassigned reference, or a planned entry blocks, and a planned entry stays out of the eligible set (F260).
- **T1978 (F259, clause 5, amendment after CPO review of the DO).** Missing or unreadable base or head entries are UNKNOWN for every kind, including a PLAN whose phase did not pass, so growth detection is never skipped for lack of evidence. An entry needs a string id and a string reference.
- **T1979 (F259, clause 5).** Missing or malformed source evidence is UNKNOWN: a SYNC without readable `sourceEntries`, and a promotion without readable accepted, known and regression entries.
- **T1957 (F260).** A promotion whose head lists any planned id is blocked with `planned-red-on-promotion`, and the same promotion with an empty planned list passes when it only shrinks.

## Not here

Any WIRE, workflow, ruleset, flag row, enforcement switch or retirement. Release's `sliceExit` (C232) and `hold Act` (C228) are Release's; they read the composed pieces from this module by injection after the DO. Controls' judge is not changed. Change's PLAN judge (change/C274) is not written here.

## Order

The DO needs controls/C239 and change/C274 on main to import nothing from them (both arrive by injection), so the DO can run in the collector before they land, with fakes for the judges in the Cases. Nothing before 2 Dec is promoted.

## Amendment 3: T1956 hands the entries that clause 5 requires

F259 clause 5 (amendment 2, T1978, T1979) makes missing or malformed entries UNKNOWN for every kind. T1956 today reads `previous` for an ordinary pull request, a SYNC and a promotion without handing any entries, so under clause 5 it would read UNKNOWN. Its assertions keep their meaning and their expected values; only the inputs change, so that each hands readable entries (the base's, the head's, and for a SYNC and a promotion the source's). No new behaviour, no Case dropped, and T1978 and T1979 are unchanged. The existing unknown-input assertions at the end of T1956 stay as they are.

## Amendment 4 (2 Dec, Owner decision): C64 is Engineering's mapping of ART

The Owner decided that ART (Accept RED, Reduce RED, Terminate RED) is a generic Controls strategy for test-driven development: Accept establishes an explicitly authorized set of observed failing Cases; Reduce prohibits growth and requires resolved entries to be removed; Terminate verifies that no RED is outstanding within a scope. It is independent of PDCA, of the kind of RED, of the repository and of the delivery process. Controls owns the reusable ART Controls; each kind owner defines its application; the instance owner ensures the checks run. Engineering consumes ART and maps it to the lifecycle: only a PLAN authorizes additions, then reduction follows. Standard kinds are discovered by name and place, custom kinds are integrated explicitly. Testing executes all Cases and reports actual outcomes, with no skipping and no inversion.

This amendment reassesses C64 against that decision. It changes no Case and no code: it states the mapping and what C64 does not yet cover.

| ART | What C64 does | Where |
| --- | --- | --- |
| Accept | the baseline is the union of the lists of the kinds, each handed over by its owner; a list is an explicitly authorized set of ids. Additions are authorized only in a PLAN: `previous` for a PLAN with a passing phase | F259 clause 1, T1956 |
| Reduce | a baseline id the previous baseline lacks fails outside a PLAN (growth); a listed Case that is no longer RED fails as stale until its entry is removed; both are the injected Controls judge's answers (`baseline-grew`, `stale-allowance`), returned unchanged | F258 clause 2, T1955, T1956 |
| Terminate | not covered. C64 judges one run against its baseline and never asks whether no RED is outstanding within a scope (a lane, a Change, a promotion) | gap, below |
| Execution | the lane's observations come from Testing's `runCases`, which runs every Case, including a registered planned RED, and reports the actual state; a Case that did not run to its assertion is UNKNOWN and never RED or GREEN (`observe`); nothing here skips or inverts | F258 clause 1, engineering/C57 |
| Kinds | C64 reads no list that is not handed to it. Discovery of the standard kinds by name and place, and the explicit integration of a custom kind, are the lane reader's (engineering/C68, F266); C64 adds no wildcard | C68 |

**What C64 does not claim.** It does not implement Terminate: that is a Control Controls delivers (the ART library), mapped by Engineering to a scope in its own PLAN once Controls' ART Controls are on main. It does not define the ART vocabulary: the words Accept, Reduce and Terminate here cite Controls' strategy and are not redefined. Where Controls' ART names differ from the words above, a narrow amendment follows.

**Open.** (1) The platform pass-through of `observe`, unused by any judge, is left as is until the CPO decides. (2) The lifecycle statement "only a PLAN authorizes additions, then reduction" is already what `previous` gives per kind; no new rule is needed. The HOLD on the DO (#3481) stays until this amendment is approved; no Wiring.

### Owner clarification (2 Dec): ART is the fifth Control Strategy; Controls plans it first

ART gets the same treatment as the existing strategies (definition, reusable Controls, Cases, Skill guidance, practical adoption evidence) and has four applications under distinct authorization contexts: Planned RED (Change; the Change folder; terminates before promotion), Accepted RED (Controls; CARE mitigation of a failing Control, which remains FAIL), Known RED (Defect; a list on main; Cases point at Defects; observed outcomes establish state) and Regression RED (Change; a list on main; Cases reference formerly satisfied product contracts; admission only by explicit authorization at the collector-to-main promotion boundary). Accepting a Control failure is not accepting a Defect.

Consequences for this Change: the order is a Controls PLAN for ART first (reconciling Controls C239, C242, C29 #2451 and Defect C2 #3467), then Engineering's consumer alignment of C64, which is the aligned PLAN this amendment prepares. This amendment does not define the four applications and does not choose between them: C64's four-list baseline (planned, accepted, known, regression) is Engineering's reading until Controls' PLAN states them, and a narrow amendment follows where the two differ. The DO #3481 stays on HOLD; no Wiring.

### Alignment with controls/C323 (ART PLAN, #3729)

Controls' PLAN states the strategy this amendment waited for. C64's consumption of it, as C323 describes its judges (the DO of C323 is not on main yet; nothing here imports it):

| ART | C323's judge | What C64 hands it |
| --- | --- | --- |
| Accept | `judgeAcceptStep`, plain `baseline` and `previous` ids plus one `authorized` fact per list; an absent fact is UNKNOWN; an id the last accepted list holds is carried and never judged again | `baseline` and `previous` are the ids of C64's lists (F259, `previous`); `authorized` is the answer of the owner of the kind of list, in that kind's own authorization context, never one rule for all kinds: Planned RED, a Change's PLAN whose phase passes (Change's answer, as `previous` already takes it); Accepted RED, Controls' CARE acceptance; Known RED, the Defect owner; Regression RED, an explicit authorization at the promotion boundary. A context C64 cannot establish is UNKNOWN and is never defaulted to true or false |
| Reduce | the existing `judgeRedRatchet` (C239), unchanged | what C64 already injects today (F258) |
| Terminate | `judgeTerminated`, `complete` and the observed Cases of the scope; a run that observed nothing is UNKNOWN | not handed over by C64 yet: the scope (a lane, a Change, a promotion) is Engineering's to map, in its own PLAN after Controls' DO is on main |

Two consequences stated here so they are not rediscovered: a promotion's carried ids are not re-checked (Kai, 30 Nov; C323 states the same), and the kind of each list stays the file's, never a field (C242). C64 keeps injecting the judges it is given and imports no Controls code; where C323's names or inputs differ at its DO, a narrow amendment follows. The four applications are defined by their owners, not here. The DO #3481 stays on HOLD; no Wiring.

### Amendment from the approved ART PLAN (controls/C323, merged into `kaal/controls/art-strategy`, 2 Dec)

C323 now says that an id the last accepted list holds is carried and never judged again only while its authorization context is unchanged, and that the consumer drops an id whose context changed from `previous`. That makes one thing explicit for C64, which the table above did not: **`previous` is the consumer's to build per context.** C64's `previous` already differs by kind of pull request (ordinary, SYNC, promotion, PLAN); an id whose list, kind, authorizing context, reference or scope is not the same as in the last accepted list is left out of `previous`, so Accept judges it again, and a context C64 cannot establish is UNKNOWN. The statement "a promotion's carried ids are not re-checked" (Kai, 30 Nov) therefore holds only for ids whose kind, list, authorizing context, reference and scope did not change at the promotion; it is not a rule that carries any id across a changed context. No code changes in this amendment: F259's per-kind rules already build `previous` from the pull request's own facts, and a Case on the changed-context drop belongs with the DO alignment that follows Controls' DO. The ART judges are still not on main, and C64 depends on none of them. The DO #3481 stays on HOLD; no Wiring.

### CPO correction (2 Dec, on 1c60bb39): authorization is per kind

The passing-PLAN rule above is the Planned RED application only, because PLAN is Change's authorization context. The other kinds keep their own: Accepted RED by Controls' CARE, Known RED by the Defect owner, Regression RED by explicit authorization at the collector-to-main promotion boundary. C64's lifecycle wording ("only a PLAN adds") therefore reads: in Engineering's lifecycle, additions to the Planned list are authorized only by a PLAN; the other lists are authorized in their owners' contexts, which C64 consumes as facts and does not define. Carried authorization needs an unchanged reference and scope as well as the same kind, list and authorizing context; any of them unknown is UNKNOWN. Terminate stays separate. The DO #3481 stays on HOLD; no Wiring.
