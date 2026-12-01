# C263 evidence

Run from the repository root at the collector head (`04dbc08`), each Case imported and `run()` called:

- T2034 RED: `ENOENT` for `engineering/architecture/03-architecture/A103-capability-boundary/A103.md`. The A-record is not in the tree yet.
- T2035 RED: `records.mjs` does not export `readInterface`.
- T2036 RED: `records.mjs` does not export `kaalSiblingDependencies`.

T2034 run against the draft in `draft/` (path substituted) is GREEN, so the draft meets the criterion once the DO places it. T2035 and T2036 cannot be shown green before the DO, which writes the two functions.

DO: T2034, T2035 and T2036 GREEN after the move and the two functions. `npm test` in packages/kaal-architecture: 25 of 25 green (T26 on `kaalSiblingDependencies`, T29 export list updated).
