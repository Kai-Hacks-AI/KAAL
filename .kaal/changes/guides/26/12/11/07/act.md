# ACT - GUIDES CHG21, the eval standard derives tasks from intent, and the guide teaches a good eval

This retrospective closes CHG21 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4919](https://github.com/Kai-Hacks-AI/KAAL/pull/4919), its amendment 3 [#4931](https://github.com/Kai-Hacks-AI/KAAL/pull/4931) and the DO [#4941](https://github.com/Kai-Hacks-AI/KAAL/pull/4941), all approved by the CPO. It wrote no eval, ran none, chose no evaluator, wired nothing and published nothing.

## Liked

- **The Owner's rule became a deterministic check.** Every task of every eval cites an intent guid; the intent resolves in `10-intent/`, requirements in `11-requirements/`, and a guid from architecture or source is `TASK_SOURCE` in whatever field it is cited. A citation proves traceability only, and the guide says that qualitative review stays.
- **The CPO's note on #4919 closed a real hole.** A forbidden guid cited as `intent` would have read as an unknown intent; amendment 3 made it a TC77 test first, and the DO then made it green.
- **The guide now teaches a good eval**: from the intent, hard tasks, quality declared before the run, repeats, the work kept, a pilot that tells a good and a poor solution apart. GUIDES has its own `10-intent/` in the Owner's wording (INT1 to INT3, GUIDs kept).
- **CI after the SYNC:** `test:source` 67 of 68 GREEN and `test:changes` 88 of 88 GREEN; TC72 to TC79 are GREEN.

## Learned

1. **A fixed Case can pin the fixture's design.** TC76's fourth test spreads the base task and expects `TASK_INTENT_MISSING` when only requirements are added, while TC72 to TC74 spread the same base and expect no intent diagnostic. A default `intent` in the base cannot satisfy both, so the fixture gives a task the default intent only when a definition is built with a patch and the task names no sources of its own. It works, but it is a convention a later reader has to learn; a PLAN should state its fixture assumptions.
2. **A rule that applies to every eval makes the oldest eval fail.** RH1 reads FAIL `TASK_INTENT_MISSING` and TC64 is RED. That was the Owner's decision, but it was a red on a collector that the CPO had to read as accepted; the PLAN named it and the PR said so.
3. **`nearest 10-intent` is a path walk.** It finds the package's intent from any eval folder inside the package, and from a temporary folder in the Cases. An eval for a package outside this repository has no `10-intent/`, and reads UNKNOWN.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| RH1 conforms to the standard (TC64) | RED, accepted by the Owner | RH2 (CHG19) replaces it, and TC64 is then reconciled |
| An eval of GUIDES derived from its intent | not written | RH2, under its PLAN (#4911, approved) |
| Whether the tasks are hard and fair | not shown by a citation | the qualitative review of RH2's tasks before any run |
| TC46, TC47, TC55 | UNKNOWN by design | their blocks' evidence (parked) |

## Longed For

The promotion of this collector to main, so that CHG19 (RH2) can start: its block is CHG21 on main. No evaluator and no run are authorised.
