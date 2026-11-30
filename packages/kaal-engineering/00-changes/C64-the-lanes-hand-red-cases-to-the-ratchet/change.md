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
| PLAN | the base tip's baseline plus the ids Change's PLAN judge names as planned by this pull request | the one phase where red may grow; whether a pull request is a PLAN is Change's judgement (change/C274), injected, never decided here |
| SYNC (a merge of main, or of a collector, into a collector, hotfix or wire branch) | the union of the base tip's baseline and the source tip's baseline | each side was already approved where it landed; a red in the merge that is on neither side is growth and blocks |
| promotion (collector into main) | the base tip's baseline (main) | nothing is carried from the collector |

**Zero planned red on a promotion (Kai).** A red may go into a collector and never into main. So a promotion also requires the head's planned baseline to be empty: the answer of the composition for a promotion is blocked, with reason `planned-red-on-promotion`, whenever the head holds any planned id, whatever `previous` says. A collector with any planned red cannot promote. The ratchet itself never learns this; it is the composition's rule for the kind.

The kind of a pull request comes from Git data of the pull request (the base ref and whether the head is a merge commit whose second parent is the source), not from its title or body. A PLAN is the one kind not read from Git: it is Change's answer. Where the kind cannot be established, the composition answers UNKNOWN and blocks.

### Open questions, not decided here

1. **Known and accepted reds on main.** Kai: these are a separate route. A promotion that carries a known red (filed defect) or an accepted one (ratchet debt) that main does not hold would read as growth under the table, so it blocks until the Owner says how those reach main. The first slice has only planned reds, so this does not bite yet.
2. **Wiring.** Kai: Wiring test Cases direct are red, and the Wiring ratchet is preventive, down only. How a WIRE's own Cases go from red to green with the WIRE, without a red on main, needs analysis end to end with Release; not decided here.
3. **Who sets the blocking switch** per lane (`flags.json` row or Release's route). Engineering owns `flags.json`; Release owns the slice. Not before the Owner's go.

## Three new Cases

All three are RED in this PLAN (`.red.mjs`), one per commit.

- **T1955 (F258).** `observe` maps a report to `{ complete, observed }`: an incomplete execution gives `complete: false`; a Case that did not run to its assertion is UNKNOWN; RED and GREEN stay as they are; and `compose` returns the judge's answer unchanged and answers blocked when no judge is handed over.
- **T1956 (F259).** `previousBaseline` for each kind: ordinary is the base's baseline; PLAN is the base's plus exactly the ids Change's judge names, and nothing else; SYNC is the union of both sides and an id on neither side is growth; an unestablished kind is UNKNOWN.
- **T1957 (F260).** A promotion whose head lists any planned id is blocked with `planned-red-on-promotion`, and the same promotion with an empty planned list passes when it only shrinks.

## Not here

Any WIRE, workflow, ruleset, flag row, enforcement switch or retirement. Release's `sliceExit` (C232) and `hold Act` (C228) are Release's; they read the composed pieces from this module by injection after the DO. Controls' judge is not changed. Change's PLAN judge (change/C274) is not written here.

## Order

The DO needs controls/C239 and change/C274 on main to import nothing from them (both arrive by injection), so the DO can run in the collector before they land, with fakes for the judges in the Cases. Nothing before 2 Dec is promoted.
