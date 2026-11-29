# C222 change

## Reason

The Owner decided on 29 Nov that four things are one idea: a ratchet's accepted findings, a Change's planned reds, a known defect and a feature that accepts a regression are all real Test Cases that are RED, each allowed by one explicit record. A plain run shows them RED. A run judged against the records is GREEN. The idea is test-driven development, a Controls library strategy next to ratchet, drift and soak, so its name is `tdd`. It changes the ratchet (accepted findings become Cases), so it lands before Controls publishes to npmjs.

## PLAN

1. Record the intent I54, the Requirement F249 and the Cases T1896 to T1899, enduring and RED now.
   - T1896: `judgeAllowedRed({ observed, allowed })` over made-up data. Each kind (planned, accepted, known, regression) holds a RED Case that one open record allows (plain RED, judged PASS, the held Case named with source and holder). It finds unallowed, stale (allowed but GREEN), absent (allowed but not run), closed, overlap (two owners) and reference (the entry names another record). UNKNOWN for what it cannot read, and UNKNOWN wins over FAIL. Order of inputs does not change the answer.
   - T1897: `judgeWeakened({ base, head, allowed })` over made-up fingerprints `{ file, assertions, count }`. A removed Case or fewer assertions fails unless an open regression record names that Case. A changed assertion list is reported, a changed file alone is a refactor, and equal fingerprints pass. UNKNOWN for fingerprints it cannot read.
   - T1898: the accepted kind is the ratchet and adds nothing: over made-up baselines, `judgeAllowedRed` gives the same unallowed, stale and verdict as `judgeCensus` gives missing, stale and verdict.
   - T1899: a control declares `strategy: tdd` with `allows: [<kind>, ...]` (preventive or detective); `allows` containing accepted carries the ratchet fields and no other kind may; the wrong declarations are refused with their recovery; the Skill reference `references/tdd.md` names the judge, the four kinds, the verdicts, that a plain run is RED and the judged run GREEN, that UNKNOWN is never clean, and the helper limit below; it uses no `register`, `expected-red` or `OutOfSync`, and names no setup (no KAAL, GitHub, workflow or ruleset).
   - All four run GREEN against a scratch implementation (not committed: `scripts/tdd.mjs`, a patch of `scripts/lib/find-controls.mjs`, `references/tdd.md`): the package suite stays GREEN. Mutations each caught: no overlap finding, no stale finding, no fewer-assertions finding, a regression record that does not name the Case still allowing, a closed record still allowing.
2. `00-changes/C222-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C222`) lists T1896 to T1899. `test/plan-register.json` carries the same four entries as a temporary mirror, because the package's lane reads nothing else; the mirror leaves with the lane (C220 DO). No script, workflow, record, flag or ruleset change in the PLAN.

## DO

Not authorized by this PLAN. On its merge into the collector:

1. Add `scripts/tdd.mjs` (pure: no file, git, network or clock access), the `strategy: tdd` and `allows:` declaration in `scripts/lib/find-controls.mjs`, and `references/tdd.md`. Entries of the four Cases leave `planned-red.json` as each turns GREEN, one Case per commit.
2. Changes no existing control, baseline or workflow. The ratchet keeps judging as before; moving a ratchet's accepted findings to RED Cases is a separate adoption Change per ratchet (the first is CTL36, a WIRE that needs the Owner's own go).

## What it does not do

- **It reads, it never owns.** Controls owns the judge and the declaration. The Change owns `planned-red.json` (C272), the defect capability owns the defect record and the file `known-red.json` in it, the element that accepts a regression owns `regression-red.json`, the ratchet owns `accepted-red.json` beside its baseline history. Controls only says how the judge reads them; the caller passes the records in.
- **Fingerprints come from Testing** (`evidence.fingerprints`, its F11 PLAN), read for base and head and compared by Case id. The stated limit: assertions made through a helper (for example a shared `lib.mjs`) can be weakened without moving either fingerprint unless local imports are included. `references/tdd.md` says so.
- **Guard** can pick the runs up: a record is a JSON list of `{ id, reference }` in a known place, which is the nearest thing Guard has to a declaration it can walk. That is for Guard's own PLAN after 2 Dec.
- No Testing dependency (C220), no placement of the lane (Engineering's C57), no WIRE, flag, ruleset, workflow change or publish.

## Naming

The pattern is `<kind>-red`: planned, accepted, known, regression, each stored as `<kind>-red.json`. `register` and `expected-red` retire. Verdicts: held, stale, unallowed, closed, absent, overlap, reference, UNKNOWN.

## Order

Behind the delivery promotions (check 4 chain, C215, C216). C220 and Engineering's lane are independent of it. It lands before Controls publishes to npmjs.
