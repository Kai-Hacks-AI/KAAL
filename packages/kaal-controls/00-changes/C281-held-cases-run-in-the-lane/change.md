# C281 change

## Reason

F248 states that a Case a Change's register lists is skipped by `npm test` and still executed by the placement lane while its Change is open. The lane runs `test/cases.test.mjs` through Testing, and the runner skips the held Cases unconditionally, so the lane never observes them RED. On the first PLAN of the new registers (C264, #3547) Engineering reports `error:` for each listed Case with `observed {"GREEN":155,"RED":0,"UNKNOWN":3}; held 0`. With the gate below the same tree reports `held 3` and no finding. The fault is in Controls' runner, so the fix stays here and the lane stays as it is.

## PLAN

1. Record the Requirement F265 (serves I36) and the Case T2071 (plain `.test.mjs`), enduring and RED now. T2071 copies the package's runner into a temporary package that holds a green Case, a red Case and a register listing the red one, and runs it twice. With Node alone the held Case is skipped, named as held and the run passes. With the environment variable that Testing sets for every Case file it runs (`KAAL_TESTING_CASE`), the held Case runs, fails by its own assertion, and the run fails. The variable is read as a plain name; the runner imports nothing.
2. `planned-red.json` lists T2071. Amendment of F248's T1890: its runner copy is spawned with the same environment filter that already drops `NODE_TEST*`, and now also drops `KAAL_TESTING_CASE`, so that T1890 still proves the Node-alone behaviour when it is itself run by the lane. T1890 stays GREEN now and after the DO. Its text and number are otherwise unchanged.
3. Proof before the PLAN: T2071 is GREEN against a scratch copy of the DO, and each of these mutations is caught: the gate removed (held Case always skipped), the gate inverted, the skip kept but the held Case also run, the held Case run without the named reason under Node alone.

## DO

Authorized by this PLAN once approved, in its collector: `test/cases.test.mjs` skips a held Case only when `KAAL_TESTING_CASE` is not set (one condition, one comment line). T2071 leaves `planned-red.json`. Evidence in `change.md`: the package lane GREEN, `npm test` unchanged (the held Cases still skipped and named), and Engineering's lane over a tree with a held Case reporting `held 1` and no finding.

## Not here

- Any change to the lane, Testing's runner, a workflow, WIRE, flag, ruleset or promotion.
- The planned REDs of any other Change.

## Order

It unblocks every PLAN that carries planned REDs, first C264 (#3547), and changes nothing else.

## Amendment 1: PLAN and DO land together

The PLAN cannot pass Engineering on its own: its held Case T2071 is observed UNKNOWN until the gate exists, and the gate is the DO. The Owner chose (1 Dec) to put the one-line DO into the PLAN's pull request, with T2071 off the register. This holds for this Change only; it is the bootstrap of the register mechanism. Evidence: T2071 GREEN; `npm test` unchanged for held Cases (still skipped and named); T1890 GREEN under the lane's environment; Engineering's lane over this tree reports no finding.
