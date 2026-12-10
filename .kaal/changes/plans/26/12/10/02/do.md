# DO - kaal-plans CHG6: the package declares its standard test scripts

Implements the [CHG6 PLAN](../../../../../../../packages/kaal-plans/02-changes/CHG6/plan.md) ([#4776](https://github.com/Kai-Hacks-AI/KAAL/pull/4776)). `package.json` declares `test:source` (the requirement Cases) and `test:changes` (the Cases under `02-changes`), so a consumer's workflow can verify the package. GAP1 is closed and removed with its change Case (TC28); TC27 passes. No Case text was changed in the DO. Nothing else changed: no script, Skill or requirement.

`npm run test:source` on Node 24: 41 tests, 41 pass, 0 skipped. `npm run test:changes` stays RED on the old C1 work (G2, G3, B1, B3, B4) and skips the CHG4 release blocks as UNKNOWN; that is unchanged by this Change.
