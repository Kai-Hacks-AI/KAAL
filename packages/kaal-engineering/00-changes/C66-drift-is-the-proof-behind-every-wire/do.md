# C66 DO

Built from the approved PLAN (#3439). One module, `engineering/placement/drift/files.mjs`, with the two layers.

- `compareFiles({ pairs, read })`: synchronous, one `{ path, state }` per pair (`same`, `differs`, `missing`, `unreadable`). A reader that throws, or a source that cannot be read, is `unreadable`, never `same`. The comparison is text equality (a copy); Release's `pairHolds` replaces it when Release extracts it.
- `fileItems({ sources, installed, list, readAt, lastChange, history, now, limit })`: plain items for the injected judge (`live`, `pinned`, `main`, `pin`, and `since` when outdated), the census (`declared`, `scans`), the age per outdated item and `unknown` for any path that cannot be read. The age starts at the earliest change in the unbroken trailing run of source versions that all differ from the installed text; a version equal to it ends the run.
- It imports nothing, writes nothing, and names only the audit mode.

Red to green: T1961, T1962, T1963 and T1966 were RED in the PLAN (`files.mjs` did not exist) and are GREEN now, renamed `.test.mjs`. The placement lane: 143 GREEN, 0 RED, 0 UNKNOWN, held 0, findings 0.

Not here: no WIRE, workflow, schedule or ruleset; Controls' judge is not imported; Guard's audit and Release's `pairHolds` and A67 mapping are theirs.

## After the CPO's review of the items (amendment #3469)

- `live`, `pinned` and `main` are now one canonical value, `{ sha256, text }`, with no path, so a file equal at all three is equal to the judge whatever the paths. The id keeps the installed path.
- `judgeInput(result)` hands `judgeDriftSet` its three arguments: every declared installed id, one whole scan of the installed ids (`{ source, items, skipped: [] }`) and the items. Engineering imports no Controls code.
- **Evidence through the actual judge.** T1974 runs the items through Controls' real `drift.mjs` (now on main, #3455): identical content is `pinned` with a PASS census, an edited install is `drift`, a moved source is `outdated`, a source with no install is a stale census entry and an install with no source a missing one. The SYNC (#3478) brought the judge onto this collector; T1974 is renamed `.test.mjs` and runs GREEN against it.
- T1961, T1962, T1963 and T1966 are GREEN; the placement lane: 143 GREEN, 0 RED, 0 UNKNOWN, held 0.

## Unreadable evidence is UNKNOWN (amendment #3494, F262 clause 5)

- `judgeInput` no longer emits `skipped: []`. A failed listing is a scan whose `items` is `null`; every path that could not be read (live, pinned, main, or the history an outdated item needs) is handed to the scan as `skipped`. The census is UNKNOWN through Controls' actual judge, so a drift run never certifies on incomplete evidence.
- `fileItems` reports such a path in `unknown` and emits no item for it (the judge also answers `no-item` for a declared id without one).
- T1984 and T1985 are renamed `.test.mjs` and GREEN through the actual judge (T1984: unreadable installed file, unreadable source, failed listing; T1985: history reader that throws). T1961, T1962, T1963, T1966 and T1974 stay GREEN.
- Empty history (amendment #3503, T2005): an outdated installation whose history is empty, or holds no version differing from the installed text, cannot establish the divergence age. `fileItems` reports it in `unknown` and emits no item, so the run is UNKNOWN through Controls' actual judge. A valid history still gives the age. T2005 is renamed `.test.mjs` and GREEN; T1974 (now handing one valid history version) and the other drift Cases stay GREEN; placement lane 147 GREEN. The run stays read-only: nothing is written.
