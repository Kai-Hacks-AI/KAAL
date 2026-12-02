# release/C328 PLAN: controls ACT reads Testing's run report and observation@2

## Reason
Testing C85 (#3361, merged into its collector `kaal/testing/interfaces`) declares Testing's interfaces and changes two contracts that Release's `controls ACT` workflow consumes (release/C135): `kaal-testing run` now exits **1 on RED** and **3 on incomplete or UNKNOWN** (2 stays usage or error), and the observation record is `kaal-testing/observation@2`, in which `evidence.execution.complete` states **execution only** and `evidence.intact: false` means no evidence. Before C85 promotes, its consumers have to read the new contracts (CPO, 2 Dec: "adapt consumers to the changed exit-code and observation schema contracts before promotion; RED execution must not be mistaken for failure to produce evidence"). Today, `run Cases` pipes the run into `run-report.json` under bash `-e`, so a RED Case (exit 1) fails the step before the report is uploaded: no report, no observation, hold Act UNKNOWN. This PLAN says what Release changes and in what order. The contract details are as supplied by Testing (relayed 2 Dec); the DO reads them from Testing's own `interfaces()` declaration on its collector, never from this text. It authorizes planning only.

## What changes, by file
1. **`run Cases` step** (workflow source `05-src/wiring/workflows/controls-act.yml`, live copy `.github/workflows/controls-act.yml`): run the Cases without letting a RED or incomplete exit end the step; capture the exit code; **fail the job only on exit 2 or when no `run-report.json` exists**; exit 1 and 3 continue with the report as data. An empty carried-Case list still writes `{}` as today.
2. **`observe Cases` step and `assemble-observation.mjs`** (`05-src/phase/`): accept `kaal-testing/observation@2`; read `evidence.execution.complete` as execution only; treat `evidence.intact: false` as **no evidence** (UNKNOWN, never verified empty); keep the untrusted-report checks unchanged. The assembler is a pure judge of the report's shape and gets the Cases below.
3. **hold Act's reader** (the judge that consumes `observation.json`, release/C103 and release/C125): reads the new fields the same way, so `execution.complete` no longer stands for integrity and `intact: false` is UNKNOWN. Engineering **#2646** (Hold Act reading the observation) is checked against `observation@2` here: Release finds out whether it already reads or assumes the old meaning and says so in the DO; any change to Engineering's file is Engineering's.

## Order (judge first, WIRE last)
- **(a) Tolerant reader first, no WIRE.** The assembler and the hold Act reader accept **both** `observation@1` and `observation@2`, so they can be promoted **before** C85 without turning anything red or UNKNOWN. A reader change is judged by main's judge, so it needs its own earlier promotion (the judge-first rule).
- **(b) C85 promotes** (Testing's own, in the Owner's queue).
- **(c) The workflow change is a WIRE** (the live `.github/workflows/controls-act.yml`), landed through the Owner's own go, one at a time, after (a). Until then the live workflow still produces the old report for old Testing; the new run step also works with old Testing (exit 0 or 1 with a report). **No WIRE, flag or activation is assumed by this PLAN.**
- **(d) Retire the observation@1 branch** of the readers in a later Change, once no producer writes @1 (the reader's own ratchet), not in this one.

## Equivalent protection
Hold Act still answers UNKNOWN whenever the report is missing, not well formed, names other files than asked, or `intact` is false; UNKNOWN never becomes PASS or verified empty. The change only stops RED execution from being read as "no evidence", which is a false UNKNOWN today. No preventive Control is disabled, and `hold Act` stays advisory as flagged.

## Cases (drafts, RED today)
- T2266: the run step continues with the report on exit 1 and exit 3, and fails on exit 2 and on a missing report (a fixture shell run of the step's logic).
- T2267: the assembler returns Testing's observation unchanged for a well-formed `observation@2`, and answers UNKNOWN for `evidence.intact: false`.
- T2268: both `observation@1` and `observation@2` are accepted by the reader until retirement; an unknown schema is UNKNOWN.
- T2269: hold Act reads `execution.complete` as execution only: a complete execution with `intact: false` is UNKNOWN, a RED run with a complete report is a verdict about the Cases, not an absence of evidence.
Ids as assigned by Core (T2266 to T2269); provisional until the DO.

## Not in this Change
No DO, no WIRE (the live workflow stays as it is), no flag change, no activation, no change to Testing's or Engineering's files, no ruleset or permission change. C85's promotion order is the Owner's.
