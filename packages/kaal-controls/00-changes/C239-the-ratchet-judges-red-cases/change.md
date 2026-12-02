# C239 change

## Reason

The Owner decided (30 Nov) a design for every Case that is red on purpose, whatever the reason: one strategy, the ratchet, owned end to end by Controls, with these rules. A listed red that turns green blocks, because the allowance is stale. A red that is not listed blocks. The first adoption sets the baseline. The list never grows. Controls knows no reason (a Change not done yet, a ratchet finding, a known defect, a changed requirement), has no growth flag and no notion of a PLAN. Each reason is a small control of its consumer, with its own list kept as content in the consumer's instance and never as code or a schema in a package. The rule that a red may be added only in a PLAN is Change's own control. Guard runs the subscribed controls and never reads a list.

The ratchet of Controls already has these rules, for findings (`judgeRun`). The one thing it lacks is the reading of a run of Cases: which Cases are findings, and what a run that could not be observed means. This Change adds that and nothing else. The C222 collector, with its four kinds and its own strategy, is not promoted as it is: this design replaces it, and the reasons it modelled (`overlap`, `closed`, `reference`) were each about a kind or a holder, which Controls no longer knows.

## PLAN

1. Record the intent I61, the Requirement F256 and the Cases T1947, T1948 and T1949 (plain `.test.mjs`), enduring and RED now.
   - T1947 holds the behaviour of `judgeRedRatchet`: an unlisted red, a listed Case that is green and a baseline that grew each block; a shrinking baseline passes and gives `next`; an empty baseline that stays empty is spent; no previous baseline, an incomplete run, a Case that did not run to its assertion, a listed id that was not run, a malformed or repeated observation and a list that is not plain ids are each UNKNOWN and blocked; the answer is `judgeRun`'s own for the same findings; frozen input is accepted and the order of the Cases changes nothing.
   - T1948 holds the source: it imports only `./ratchet.mjs`, reads no file, clock, environment or network, and holds none of the words planned, known, regression, PLAN, kind, schema or holder, reads no `reference` field and names no record, control or path.
   - T1949 holds `references/red-cases.md`: it names the function and its inputs and the answers, says a red is observed and never declared, says why a red is listed and who adds to the list are not the library's to say, tells a consumer to hand over plain ids, names no reason, record or path, and is reached from `modes.md`.
   - All three run GREEN against a scratch copy of the package. Each of these mutations is caught: the completeness check, the UNKNOWN Case, the listed-Case-absent check, the duplicate check or the list check removed; the findings not sorted; a reason word, an import of a file reader, a `reference` field read or a second export in the script; and, in the reference, the observed-never-declared sentence, the not-the-library's sentence, the plain-ids sentence, a reason word, the link from `modes.md` or a named answer removed. One mutant (taking every Case that is not GREEN) is equivalent, since the UNKNOWN check comes first.
2. `00-changes/C239-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C239`) lists T1947 to T1949. `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag or ruleset change in the PLAN.

## DO

Authorized by this PLAN once approved, in the collector `kaal/controls/ratchet-red`, which is cut from main: add `scripts/red-ratchet.mjs` and `references/red-cases.md`, and one sentence in `references/modes.md` that leads to it. The entries of the three Cases leave `planned-red.json` and the mirror as each turns GREEN. Evidence in `change.md`: the package lane GREEN, the existing ratchet Cases unchanged, and the diff holding no change to an existing script.

## Consequences, each its own amendment or Change, not done here

- **C234 (`STRATEGY.md`) and C238 (strategy selection).** Allowed red is no strategy any more, so the lists of both fall from five strategies to four: ratchet, drift, merge-route and trusted-steps. C234's F254 and T1931 and C238's F255, T1945 and T1946 (the tree node, its scenario, its "Where to read" line and the reference list) each need a narrow named amendment. The ratchet reference stays `modes.md`, which now leads to `red-cases.md`.
- **C222.** Its collector (`kaal/controls/tdd`) stays on hold and is not promoted as it is. What it held is not carried: the four kinds, `strategy: tdd` and `allows:`, and the findings `overlap`, `closed` and `reference`. The guarantee that every red has exactly one owner is now the consumers' by construction (one list and one control for each reason), and nothing in Controls checks it across lists. The judge of a weakened Case (`judgeWeakened`) is not carried either: it is the one part of C222 that is not about a list, and it needs its own decision. It can become findings for the same ratchet (the Cases that got weaker), which is not decided here.
- **CTL36 and CTL20.** Their baselines are finding names and stay a ratchet over findings. They move to red Cases only where a finding becomes a Case of its own. That migration is Release's, a WIRE, and needs the Owner's go.
- **Consumers.** Change's records keep their own shape (`schema`, `entries` with `reference`) and its control hands Controls the ids as plain strings. Reading the list and observing the run belong to the adopter (Engineering's placement for the Change record), and no consumer imports anything from the package.

## Not here

- Any consumer's control or list, the rule that only a PLAN may add a red, the weakening of a Case, and any gate, WIRE, flag, ruleset or workflow.
- Promotion. The DO and ACT may run in the collector now. When it is promoted is timed separately by the Owner, so as not to disturb main.

## Order

PLAN, DO and ACT may run now in the collector. Independent of the 2 Dec delivery gates and of C222's collector, and not before the layout migration moves the Skill, if that moves it.

## DO evidence

The DO adds `scripts/red-ratchet.mjs` and `references/red-cases.md`, and one sentence in `references/modes.md` that leads to it. The three Cases are GREEN and their entries have left `planned-red.json` and the mirror. The package lane: 137 GREEN, 0 RED, 0 UNKNOWN, none held. The diff changes no existing script, control or declaration, and nothing outside the package.
