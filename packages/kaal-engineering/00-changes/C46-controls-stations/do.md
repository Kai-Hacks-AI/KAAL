# C46 do

The DO of the merged PLAN (#3001), after release C175 (the list `STATIONS` in `engineering/release-management/05-src/lib/stations.mjs`) reached main and the collector was synchronized with main.

- **`registry-run.mjs`** imports `STATIONS` from that module and passes it as the third argument of `registryAt`.
- **`evidence-run.mjs`** imports `STATIONS` and passes it to `findControls` as `{ stations: STATIONS }`.
- **No second list** of station names is in `13-source/controls/` (T1741 holds it). The library functions of today ignore the extra argument, so this changes no output until controls C161 reads it; then the caller already passes what the library needs.
- **Both calls bind the file lists to a name first** (`entries`, `files`), because T1740 reads the call text and a nested call would hide the argument. No Case expectation changed.

T1740 and T1741 are green, and so are T1620 to T1624 (F102). No WIRE: the sources travel to no workflow, and the two workflow sources call `judge-run.mjs`, not these runners.
