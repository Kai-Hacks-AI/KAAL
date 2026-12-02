# C64 DO

Built from the approved PLAN (#3434) and its amendments (#3451). Three pure modules in `engineering/placement/lane/`; none imports anything, reads a file or calls a judge of its own.

- `observe(report)`: a runner's report (`execution.complete`, `tests[{ id, actual }]`) becomes `{ complete, observed }`. A Case whose `actual` is not RED, GREEN or UNKNOWN is UNKNOWN; an incomplete or unreadable run is not complete. A runner-neutral observation `{ complete, observed }` (with an optional `platform`) passes through unchanged, so any runner works and kaal-testing only enriches.
- `compose(report, { baseline, previous, judgeRedRatchet })`: hands the observed Cases, `baseline` and `previous` to the injected judge and returns its answer unchanged; with no judge it blocks (`no-judge`).
- `previousBaseline({ kind, base, ... })` and `guardPromotion({ planned })`:
  - ordinary, DO and ACT: the base's baseline; an entry (an id and reference pair) that is new, or whose reference changed with its id unchanged, blocks with `red-grew-outside-plan`.
  - PLAN: the base's plus the entries the head adds, only when the phase passes (Change's judge authorises the phase and returns no ids); a phase that does not pass adds nothing and blocks growth.
  - SYNC: the union of both sides; entries carried unchanged from the source are not growth, a new pair or a reassigned reference is.
  - promotion: main's baseline plus the collector's accepted, known and regression ids, never planned; a planned entry is never eligible, and `guardPromotion` blocks a head that lists any planned id (an unreadable list blocks too).
  - an unestablished kind, an unreadable base or source, or an unknown phase is UNKNOWN (`unknown`), never clean.

Red to green: T1955, T1956, T1957, T1965 and T1967 were RED in the PLAN (the modules did not exist) and are GREEN, renamed `.test.mjs`. `npm run test:engineering`: 809 pass, 0 fail; the placement lane: 143 GREEN, 0 RED, 0 UNKNOWN, held 0, findings 0.

Not here, and not authorised: no lane is wired to the composition (changing the `ci.yml` source so Workspaces and the other lanes read their run through the lists is a later Change and a WIRE of the installed workflow, with Kai's go); no judge is imported (Controls' `judgeRedRatchet` and Change's `judgeRedAdded` are handed in); no ruleset, no flag, no enforcement. Release's own promotion route rule can be dropped once this is on main.
