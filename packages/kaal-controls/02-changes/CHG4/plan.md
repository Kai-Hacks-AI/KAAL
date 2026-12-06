# PLAN - kaal-controls CHG4: check the hotfix admission and exit

## Why

A hotfix closes one Defect on main and travels alone. Two moments need a judgement: admission (the Defect is really shown) and exit (the Defect is really closed). Engineering's interim `hotfix-verify.mjs` judges the exit only and does not check that the Case left the known-red list. TESTS observes, DETECTS records the Defect and its known-red list, CONTROLS checks. Priority from the hotfix journey (coordinator relay, 6 Dec).

## What

One more rule kind for `kaal-controls check <rule> <report>` (CHG1):

```json
{ "schema": "kaal-controls/hotfix@1", "stage": "admission", "knownRed": "known-red.json" }
{ "schema": "kaal-controls/hotfix@1", "stage": "exit", "knownRed": "known-red.json", "base": "base-known-red.json" }
```

Paths are relative to the rule file. `known-red.json` is `{ "defect": "<guid>", "cases": ["<guid>"] }` (the DETECTS record). The report is the TESTS Observer report (`kaal-tests/observer@1`).

1. **Admission.** PASS: valid, complete report, the head list names at least one Case, every listed Case is RED and executed. FAIL: a listed Case that is GREEN (`not-red`), or an empty list (`no-red-case`).
2. **Exit.** PASS: valid, complete report; every Case of the base list is GREEN and executed; the head list names none of them. FAIL: a base Case that is RED (`still-red`) or still listed at the head (`still-listed`).
3. **UNKNOWN**, never PASS: an incomplete or foreign report, a listed Case missing or UNKNOWN, an unreadable list, no base list at exit, a base list of another Defect, an unknown stage. A failure established by itself (a Case reported RED or GREEN-but-listed, and executed) is FAIL whatever else is UNKNOWN.
4. **Result.** SHARES `kaal-shares/result@1`, restated nowhere; stage, Cases and findings in the opaque `detail`.

The check judges one Defect from the files it is given. It does not tell a flow-down of main from a hotfix: the consumer does that before it runs the check (the consumer merges the per-Case reports and keeps flow-down detection). Scope judgement of the diff stays with GUARDS and Engineering.

## Where

`packages/kaal-controls`, in the sources CHG1 delivers. No TESTS or DETECTS import, no Git, no GitHub, no OS command. The CI name is `KAAL controls - hotfix`, wired by Engineering (a WIRE needing Kai's go).

## Constraint (Kai, D2 on #4152)

CONTROLS, GUARDS, DETECTS and TESTS target 0.0.1-rc.0 (`next`); the BUG2 hotfix journey is the first shared consumer scenario. No development or runtime dependency on any of the other three: only the common SHARES and HOSTS. Engineering composes them through public contracts (the Observer report and the known-red file are data, not imports). The check delivers value alone and more in composition. This is a release objective only: no DO, WIRE, ruleset or publication is authorized by this PLAN.

## Prior art

Ported: the Observer states and "UNKNOWN is never PASS" from `judgeRedRatchet`; an established failure is not masked by unrelated UNKNOWN, as in CHG3. Not ported: Engineering's exit-only `hotfix-verify.mjs`, which Engineering retires when the DO is wired.

## Blocks

BLK1 SHARES result contract, the only block. CONTROLS judges supplied evidence against documented contracts (the Observer report `kaal-tests/observer@1` and the known-red file `{defect, cases}`) independently of who produces it: no need on TESTS, DETECTS or Engineering is declared. Engineering owns the composition (the reports per stage, the base list, the flow-down detection, the CI name `KAAL controls - hotfix`) and its own integration dependencies. The Change is blocked as a whole while the BLK1 Case is not GREEN.

## Requirements and Cases

[10-intent](10-intent/intent.md); REQ1 to REQ6 in [11-requirements](11-requirements/), each with an executable target Case; GAP1 to GAP6 in [gaps/](gaps/), each with its own Case. All RED today.

## Out of scope

Implementation, the CI wiring, scope judgement of the diff, the DETECTS record format, and any change in other packages' folders.
