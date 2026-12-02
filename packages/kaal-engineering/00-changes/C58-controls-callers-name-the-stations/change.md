# C58 change

## Design

- New `13-source/controls/stations.mjs` exports `STATIONS`: Developing, Collecting, Integrating, Hotfixing, Wiring, Promoting, Publishing. One list for both callers (DRY).
- `registry-run.mjs` calls `registryAt(files, station, { stations: STATIONS })`; `evidence-run.mjs` calls `findControls(files, { stations: STATIONS })`. I assume the option is the list of station names, as Controls wrote it. If C227 shapes it differently, a narrow amendment here follows before the DO.
- No result changes: the library ignores the option today.

## One new Case

T1896 (F250), RED in this PLAN (`.red.mjs`): both callers pass `{ stations: STATIONS }`, and `STATIONS` equals the list in `engineering/release-management/05-src/lib/stations.mjs`, so the two lists cannot drift.

## Not here

No library change (Controls' C227), no WIRE, flag, ruleset, workflow or publish. The shim removal (`registryAt` move) stays its own later Change.
