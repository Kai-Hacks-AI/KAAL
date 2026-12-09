# DO CHG2 - releases have a place and a Case next to them

Delivered as planned: REQ2 (the convention) with its permanent Case TC5, kaal-releases' own first release `02-releases/0/0/1/rc.0/release.md` with its Case TC4 next to it, and `test:releases` in `package.json`. No change to `13-source`.

The Cases are the evidence: TC3 (GAP1, change Case) reads the package and runs `composition` on the release; TC4 and TC5 are permanent. The `KAAL releases` workflow stays a need on Engineering (WIRE, separate go); `test:releases` is what its `planned releases` job would run.
