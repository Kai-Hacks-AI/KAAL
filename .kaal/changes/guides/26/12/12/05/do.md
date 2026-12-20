# DO - GUIDES RH2 re-pin on main

Authorized by the Owner (CPO handover, 2026-12-12): re-pin RH2's digests to the packed artifact built from main with CHG19 (#4998) and CHG22 (#4999) on it. It changes nothing else: the intents, the three tasks, the four BASS arms, `repeats`, the quality criteria and their anchors, the pilot scores and the Evaluator chapter are unchanged byte for byte. No eval run, evaluator, WIRE or publication is authorized or done.

## What changed

`20-learnings/rehearsals/RH2/evals.json`, `kaal.digests` only:

| | Before (pinned at the CHG19 DO) | After (main `b954d221`) |
| --- | --- | --- |
| content | `sha512-azby54wMM+U6dpSOu6GjcCw2cVdF6zLXazMNCr4s7MrKDWEqqJuc8p8fvZ3xiIHLSzIkpUmtkahHoK7TG+Te/w==` | `sha512-8XoSXy7IeGMBynOJxA9p2ToTjnW07QQ2dLZjY+db0QAmf7NNfe/PGD/MqfYMC0rLI8InET8TxLTO0OUXbmdU3Q==` |
| tarball | `sha512-qt38ai3m4Fo6TuRG27CyKQaochyKF5xwwObIxDguKd79MgyEIbHWOIMFSe1whFR1rvxP43SfME6AgwB6be5pGQ==` | `sha512-fRLT9KFT9yLsq+H7Ak191wF/1786P5WfPy+XAUut9uB+OpEFDuH28H3XUTVP2v+L00o0eiPXrp2tardEKK3+gw==` |

The artifact is `@kaihacksai/kaal-guides@0.0.1-rc.0`, packed by PACKAGES (Pick then Pack of `packages/kaal-guides`, verdict `ready-to-pack`, no findings). The version string did not change; the content did (the eval rule of CHG19 amendment 1, and CHG22's consumer `AGENTS.md`), which is why the pin was stale.

## Verified

- Pick and Pack were run twice from the same tree: both runs give the same content and tarball integrity, so the pin reproduces.
- A fresh installation of that tarball (`{"name":"rh2-work","private":true}`, then `npm install <tarball>`): `kaal-guides verify eval RH2 --definition` is PASS; `verify eval RH2` is UNKNOWN with only `RUN_MISSING`.
- `pilot/run-pilot.ts` against the new tarball: `ok: true`, the same results as before (references earn every assertion, poor solutions and negatives clearly less).
- `TC64` is as on main: only its RH1 test is RED (accepted by the Owner), its two RH2 tests are GREEN.

## For the evaluator

The pin is the artifact above and nothing else. The evaluator never re-pins: if the artifact it rebuilds or is given differs, it stops and reports to GUIDES. Any later change to the package changes the digests and needs a new re-pin with the Owner's authorization.
