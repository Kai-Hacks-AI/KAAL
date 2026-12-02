# C226 change

## Reason

The Owner decided (30 Nov, SOAK) that the soak minimum is a gate for publishing Controls: the rule `unproven-preventing` must be explicit and documented. Today `judgeStamp` (`scripts/stamp.mjs`) adds `unproven-preventing` when a control is declared PREVENTING and no run has `applied === false` with a verdict that is not UNKNOWN, but the rule is an inline expression, no Skill reference names it, and an independent product assessment (#3306, F2.4) showed an adopter meeting it as a silent policy. Release practises a fuller soak (five successful preventive runs on distinct revisions) and keeps that acceptance criterion; this Change makes only the library minimum explicit. KAOS (Keep Assumptions, Operational Skipped) is the anti-pattern the minimum guards against: shipping a blocking control on belief, hidden. The Skill is setup-agnostic and does not use that mnemonic.

## PLAN

1. Record the intent I55, the Requirement F250 and the Cases T1907 to T1909 (plain `.test.mjs`), enduring and RED now.
   - T1907: `soakProven(runs)` is exported by `stamp.mjs`, true only when an earlier run did not apply and gave PASS, REPORT or FAIL; no proof for no run, a run that applied, an unknown `applied`, no verdict, an UNKNOWN verdict; malformed runs are refused; a second proof adds nothing.
   - T1908: for every declared state and every list of up to two runs (all verdict and flag combinations), `judgeStamp` has `unproven-preventing` exactly when the state is PREVENTING and `soakProven` is false, and a proof placed before the list changes no other field and no other reason.
   - T1909: `references/soak.md` exists, is reached from `adapter.md` and `modes.md`, names `soakProven`, `unproven-preventing`, `judgeStamp`, advisory, `applied`, UNKNOWN and the minimum, says to soak is to seek operational knowledge, that the minimum does not count runs or require distinct revisions, that the acceptance criterion is the adopter's, that no run is no proof, that assuming is not knowing, and names no repository, platform or workflow.
   - All three run GREEN against a scratch implementation (not committed: `soakProven` in `stamp.mjs` used by `judgeStamp`, `references/soak.md`, two link lines): the package suite stays GREEN. Mutations each caught: UNKNOWN counted as proof, an unknown `applied` counted as proof, a second run required, the control blocked when unproven, the link from `adapter.md` removed.
2. `00-changes/C226-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C226`) lists T1907 to T1909. `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag or ruleset change in the PLAN.

## DO

Not authorized by this PLAN. On its merge into the collector `kaal/controls/soak`:

1. Add `soakProven` to `scripts/stamp.mjs`, make `judgeStamp` use it (its behaviour does not change), write `references/soak.md` and the two link lines. The entries of the three Cases leave `planned-red.json` and the mirror as each turns GREEN.
2. Evidence in `change.md`: the package lane GREEN, and `T1725` (the stamp states) unchanged and GREEN.

## Not here

The full soak judge (run counts, distinct revisions, tolerance, graduation and retirement readiness, Release's use of it) follows after publication. Release's acceptance criterion is unchanged. No WIRE, flag, ruleset, workflow change or publish. The flag file and `validateFlags` are untouched. Whether `corrective` controls are governed by flags is a separate finding of the assessment.

## Order

Behind the delivery promotions. A gate for publishing Controls, with C222, C220, naming, layout, the KAAL-free Change (C227), docs and the comprehension trial.

## DO evidence

Added `soakProven` to `scripts/stamp.mjs` (`judgeStamp` uses it, its behaviour unchanged), `references/soak.md` and the two link lines in `adapter.md` and `modes.md`. As the CPO asked, the reference says a proof is evidence that the control produced a verdict, not that the verdict was correct and not readiness to graduate. T1907 to T1909 are GREEN and their entries left `planned-red.json` and the temporary mirror together. T1725 (the stamp states) is unchanged and GREEN, and the package lane is GREEN. No Case changed after the PLAN, and no workflow, ruleset, flag or other package was touched. This is an npmjs gate, not a gate of the 2 December delivery.
