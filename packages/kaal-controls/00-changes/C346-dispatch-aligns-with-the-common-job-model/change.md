# C346 change

## Reason

Owner and CPO (3 Dec, handover 11 section 1.3.2 and Release handover 12): align Dispatch with the common Job contract and the standard Template principle, coordinating the Release adoption of Dispatch (controls/C302). Dispatch (C294) was built first, with its own record of handovers, before the Job model (C303), the ledger judgement (C333) and the Templates (C340). Observed evidence (six uncoached agents, 3 Dec): 4 of 6 reused `decideDispatch` for approval because no Approve guidance existed and the Dispatch decision was the only one; 6 of 6 inlined their own ledger check.

## PLAN

1. I85, F314 (`runForHandover`, `decideDispatchRun`, `allPassRun` in `lib/dispatch-run.mjs`), F315 (`dispatchTemplate` and the amended guide `references/dispatch.md`), A251 (the alignment, the safeguards and their named homes, the Template, the three guarantees, coexistence and coordination).
2. Cases: T2346 (A251; GREEN with the PLAN), T2347 (the decision), T2348 (composition, and each safeguard end to end through the ledger Control), T2349 (a handover as a Run and its equivalence), T2350 (the standard Template: roles, types, a conforming Definition PASS, a dropped role FAIL, an arbitrary identifier not PASS), T2351 (the guide). T2347 to T2351 are RED now and listed in `planned-red.json`.
3. Proof before the PLAN: against this branch the five fail by assertion ("dispatch-run.mjs is absent", the guide lacks the section). Against scratch `dispatch-run.mjs` and the amended guide (not committed, with the libraries of C303, C333 and C340 beside them) all 152 Cases pass. Of 39 mutations of the library (the Run or the authorization unchecked, equivalence by identity or by Work only, stale and unknown confused, refusal or PASS unchecked, a record of handovers read, an input check dropped, the Run mapped to the wrong Work or parameters, composition by identity or with a hidden FAIL, each Template role, type and flag changed, an import, an environment read and a platform name) 38 are caught, two of them after a stronger Case was added; the one survivor, dropping the invalid-Run guard of `allPassRun`, is an equivalent mutant (an invalid Run matches no judgement, so the answer is UNKNOWN either way). All 10 mutations of the guide are caught.
4. Additive: `scripts/dispatch.mjs` and its Cases (T2105 to T2108, T2117) are untouched, so no merged behaviour changes. Retiring `decideDispatch` and its record of handovers is a later Change that needs its own authorization.

## Safeguards and their homes

Refused: the authorization FAILs (Accept). Unknown: missing or unreliable evidence. Stale: the Work's revision differs, so the Runs are not equivalent. Already dispatched: the `once` Control (controls/CTL7) FAILs for an equivalent complete Report. Unreadable record: the Reports are not reliable, so UNKNOWN, never empty. Open, executed and unsuccessfully closed handovers all stay complete Reports.

## Open for the CPO and CTO

1. Sequencing with the Release adoption (C302): Release should adopt the aligned form once. Whether C302 waits for this Change's DO, or adopts `decideDispatch` first and migrates, is the CPO's call; I recommend waiting, as no consumer has adopted yet.
2. The DO needs the libraries of C303, C333 and C340 on main; the PLAN itself does not.
3. Retirement of `decideDispatch` and the amendment of T2105 to T2108 and T2117: its own Change, its own authorization.
4. Where `dispatchTemplate` lives (a data export here) follows the open question of C340 about where a Template is kept.

## Not here

No library, no guide change, no retirement of the existing decision, no Release configuration (C302, Release), no recording mechanic (Hosting), no preventive execution or effect guarantee, no Wiring, flag, ruleset, permission or promotion.
