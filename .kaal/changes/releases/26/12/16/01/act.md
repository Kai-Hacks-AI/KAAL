# ACT - kaal-releases CHG14: the command's whole result reaches the reader

This retrospective covers [CHG14](../../../../../../../packages/kaal-releases/02-changes/CHG14/plan.md): the PLAN [#5242](https://github.com/Kai-Hacks-AI/KAAL/pull/5242) and the DO [#5245](https://github.com/Kai-Hacks-AI/KAAL/pull/5245), both on the collector `kaal/releases/emit-drain`. Evidence stays in the Cases and the DO record, not in this file.

## Liked

Engineering's diagnosis named the exact lines and the size (73,643 bytes cut at 65,536), so the PLAN could reproduce it with one command before writing the Case. The Case reads the command the way `route-line.sh` does, through `out=$(...)`; a plain `spawnSync` pipe did not reproduce the loss and the first Case would have been GREEN.

## Learned

- A defect that depends on how the reader drains a pipe needs a Case that reads it the same way; a Case that reads fast enough hides it.
- `emit` is `never`, so the fix keeps its meaning: a synchronous write loop, then exit, rather than a callback that lets later code run.
- The CPO noted the EAGAIN retry has no backoff; it spins until the reader drains. Left for the CTO to assess.

## Lacked

The same `process.exit` after a write exists in `kaal-changes.ts` and in the GUARDS `cli.ts`; those belong to CHANGES and GUARDS and were not touched. The help path of this command also writes and exits, with a result far below the limit.

## Longed For

One shared way in SHARES to write a result and exit, so no command repeats this.

## Closed

CHG14 is closed. The debt marker in the approved `plan.md` names TC766, now GREEN; it dies with the Change. No WIRE, ruleset, tag or publication.
