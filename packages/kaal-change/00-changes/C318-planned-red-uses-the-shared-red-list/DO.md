# change/C318 DO

The three Cases of the PLAN turn GREEN, one commit each, in the PLAN's order. Each commit keeps the package's own Cases green: the judge, the Cases of C272 or C274 that built their lists with the retired name, and the rename of the Case move together.

1. **T7054.** `lib/planned-red.mjs` takes `kaal-controls/red-list@1`. The nine Cases of C272 (T7026 to T7034) build their lists with the shared name; nothing else in their expectations changed (9 of 9 pass).
2. **T7055.** `lib/red-added.mjs` takes the same name. The five Cases of C274 (T7040 to T7044) follow (5 of 5 pass).
3. **T7056.** The records CTL12 and CTL14 state the shared name and not the retired one; no file of `lib` holds the retired name.
4. **Manifest.** `test/verify.json` regenerated; `node test/verify.mjs` reports `verified`.

Not here, by the CTO's go: no list of another owner is converted; the conversion of the lists of C325 and C316 happens where those lists land (their collectors), by their own PRs. Not promoted before Controls C249 and Engineering C64 are on main (C249 is, #3752); a list still on the retired name is UNKNOWN for Change and for Controls. UNKNOWN is never read as PASS, no preventive Control is changed and nothing is wired. The ART transition of the parked Cases of C272 to C274 is C325's, not this DO's.
