# PLAN - kaal-controls CHG4: check the hotfix admission and exit

## Why

A hotfix closes one Defect on main and travels alone. Two moments need a judgement: admission (the Defect is really shown) and exit (the Defect is really closed). Engineering's interim `hotfix-verify.mjs` judges the exit only. TESTS observes, CONTROLS checks; the consumer names the Defect's verifying Cases. Priority from the hotfix journey (coordinator relay, 6 Dec).

## What

One more strategy of `kaal-controls check <name> <rule.json> <report.json>` (CHG1; Kai, 7 Dec: strategies are CONTROLS's `check <name>` with a rule file per consumer), named `hotfix`: `kaal-controls check hotfix <rule> <report>`. The rule:

```json
{ "schema": "kaal-controls/hotfix@1", "stage": "admission", "cases": ["<guid>"] }
{ "schema": "kaal-controls/hotfix@1", "stage": "exit", "cases": ["<guid>"] }
```

The report is the TESTS Observer report (`kaal-tests/observer@1`). `cases` are the guids of the Cases that verify the Defect. The consumer identifies them (Engineering discovers them through `verifies`, #4176) and names the same Cases at both stages. CONTROLS reads no Defect record and no list file: it judges the named Cases against the consumer-defined stage criteria (D6). Whether a record's list is empty or full on a given head is the consumer's business, not the check's. The report is built by the consumer for the state of its stage.

1. **Admission.** The report covers the fix-less state of the hotfix pull request (Engineering builds it from content, `hotfix-fixless.mjs`, see #4176). PASS: valid, complete report, the rule names at least one Case, every named Case is RED and executed. FAIL: a named Case that is GREEN (`not-red`): no Defect is shown.
2. **Exit.** The report covers the head. PASS: valid, complete report, every named Case is GREEN and executed. FAIL: a named Case that is RED (`still-red`).
3. **UNKNOWN**, never PASS: an incomplete or foreign report, a named Case missing or UNKNOWN, a rule whose `cases` is no list, an empty list (no Case named: a flow-down or an unrelated change is not judged here), an unknown stage. A failure established by itself (a Case reported RED or GREEN against the stage, and executed) is FAIL whatever else is UNKNOWN.
4. **Result.** SHARES `kaal-shares/result@1`, restated nowhere; stage, Cases and findings in the opaque `detail`.

The check judges one Defect from the files it is given. It does not tell a flow-down of main from a hotfix: the consumer does that before it runs the check. Scope judgement (the diff against the declared set) belongs to CONTROLS, GUARDS protects and Engineering composes; it is a later increment of this capability and not part of CHG4.

## Where

`packages/kaal-controls`, in the sources CHG1 delivers. No TESTS or DETECTS import, no Git, no GitHub, no OS command. The CI job is `check hotfix` in the workflow `KAAL controls` (consistent with Engineering CHG9), wired by Engineering (a WIRE needing Kai's go).

## Constraint (Kai, D2 on #4152)

CONTROLS, GUARDS, DETECTS and TESTS target 0.0.1-rc.0 (`next`); the BUG2 hotfix journey is the first shared consumer scenario. No development or runtime dependency on any of the other three: only the common SHARES and HOSTS. Engineering composes them through public contracts (the Observer report and the rule are data, not imports). The check delivers value alone and more in composition. This is a release objective only: no DO, WIRE, ruleset or publication is authorized by this PLAN.

## Prior art

Ported: the Observer states and "UNKNOWN is never PASS" from `judgeRedRatchet`; an established failure is not masked by unrelated UNKNOWN, as in CHG3. Not ported: Engineering's interim `hotfix-verify.mjs`, which Engineering retires when the DO is wired.

## Blocks

BLK1 SHARES result contract, the only block. CONTROLS judges supplied evidence against documented contracts (the Observer report `kaal-tests/observer@1` and the rule's named Cases) independently of who produces it: no need on TESTS, DETECTS or Engineering is declared. Engineering owns the composition (the Cases it selects, the report per stage, the flow-down detection, the CI job `check hotfix` in the workflow `KAAL controls`) and its own integration dependencies. The Change is blocked as a whole while the BLK1 Case is not GREEN.

## Requirements and Cases

[10-intent](10-intent/intent.md); REQ1 to REQ6 in [11-requirements](11-requirements/), each with an executable target Case; GAP1 to GAP6 in [gaps/](gaps/), each with its own Case. All RED today.

## Out of scope

Implementation, the CI wiring, scope judgement of the diff (a later increment), the format of any Defect record, and any change in other packages' folders.
