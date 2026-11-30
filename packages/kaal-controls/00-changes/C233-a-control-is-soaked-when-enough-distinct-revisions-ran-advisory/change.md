# C233 change

## Reason

The Owner decided (30 Nov) that Controls owns the soak judge, while Release keeps its acceptance criterion; SOAK is the lifecycle rule that governs a control's move from advisory to on, and is neither a type nor a way of judging (amendment 1). C226 made the minimum explicit: one earlier advisory run with a verdict (`soakProven`, the reason `unproven-preventing`). The full judge is not there: nothing says how many different revisions ran, nothing takes a number from the setup, and a short soak looks like no soak. The CPO ruled that Controls judges supplied evidence, not platform retrieval. This Change adds one pure function and its Skill reference, and nothing that retrieves or acts.

## PLAN

1. Record the intent I58, the Requirement F253 and the Cases T1927 to T1929 (plain `.test.mjs`), enduring and RED now.
   - T1927: `judgeSoak({ complete, runs, need })` counts the advisory runs that gave a verdict once per revision, passes at `need`, reports a short soak with `soak-short` (`have`, `need`) and never fails it, counts nothing for an applied, maybe-applied, verdictless or UNKNOWN run, and says UNKNOWN with a cause (never soaked) for an incomplete run, unreadable runs, a run without a revision and an unreadable `need`.
   - T1928: `references/soak-judge.md` exists, is reached from `soak.md`, names the function, its inputs and answers, why a revision counts once, that the setup supplies the number, that nothing is retrieved, that a soak is not correctness, UNKNOWN, and KAOS, and names no repository, platform, workflow or capability.
   - T1929: pure and deterministic (no import, no clock, environment or service, no setup named, arguments unchanged, frozen arguments accepted, the order of runs does not matter), and with `need: 1` it agrees with `soakProven` for every combination of applied and verdict.
   - All three run GREEN against a scratch implementation on the tip of `kaal/controls/soak` (not committed: `scripts/soak-judge.mjs`, `references/soak-judge.md`, one link line in `soak.md`). Mutations each caught: repeats counted, applied runs counted, completeness ignored, the boundary `>` for `>=`, any verdict counted, a zero `need` accepted, a missing revision accepted.
2. `00-changes/C233-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C233`) lists T1927 to T1929. `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag or ruleset change in the PLAN.

## DO

Not authorized by this PLAN. Not before C226 is on `main`: T1929 needs `soakProven` and T1928 needs `references/soak.md`. On its merge into the collector `kaal/controls/soak-judge`: add `scripts/soak-judge.mjs`, `references/soak-judge.md` and the link line in `soak.md`; the entries of the three Cases leave `planned-red.json` and the mirror as each turns GREEN. Evidence in `change.md`: the package lane GREEN.

## Not here

- How a control declares its lifecycle state, and the number `need`: the number is Release's criterion, supplied by the caller, and the declaration follows when a setup adopts the judge. It is not a `strategy: soak` declaration, because SOAK is no strategy.
- Retrieving runs from a platform, and any flag, WIRE, retirement or ruleset change.
- Changing `soakProven` or `unproven-preventing` (C226): the judge adds to the minimum and leaves it as it is.
- Any publish. The full judge may follow npmjs: only the minimum (C226) is a gate.

## Order

Behind the delivery promotions, and after C226. Promoting cuts a SYNC if the collector is behind `main`.

## PLAN amendment 1: SOAK is the lifecycle rule (Owner, 30 Nov)

The Owner settled that a control has a type (directive, preventive, detective or corrective), a strategy that says how it judges (only those Controls owns entirely), and a lifecycle (off, advisory, on). SOAK governs the move to on, so it is the lifecycle rule and not a strategy. The judge stays in Controls, and Release keeps its criterion. This amendment is wording only, in `C233.md`, in the Reason and the "Not here" list of `change.md`, and in the last paragraph of F253: the word strategy no longer describes SOAK, and the `strategy: soak` declaration is no longer named as a follow-up. No Case, no requirement item and no behaviour changes: T1927 to T1929 are untouched and stay RED and registered.
