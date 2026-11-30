# C85 change

## Finding

Kai (29 Nov, 30 Nov): observed-RED has one producer, Testing, and what helps Controls should be implemented; Controls consumes Testing's evidence and decides, and the Controls package takes no dependency on Testing. For that to hold, the interfaces an adopter relies on must be stated by Testing and proven, not inferred from a consumer's use of them.

What is on `main` (checked 29 Nov, `origin/main`): `runCases` and `kaal-testing run` produce `kaal-testing/run-report@1`; `compareExpectations` and `run --expect` produce `kaal-testing/expectations@1`; `observeAt`, `assembleObservation` and `observe-at` produce `kaal-testing/observation@1`, with `evidence.revision`, `expectedRevision`, `runId`, `producedBy` and `execution.complete`; `checkIdentity` checks an examined identity. All of it is described in the README and none of it is declared as data. The commands exit `0` whenever a document was produced and `2` for invalid input; only `mutate --strict` can exit `1`. Nothing in the package records a fingerprint of a Case.

Two consumers asked for something here. Controls' `tdd` strategy (C222) compares a Case against the base and needs, for each Case id, a fingerprint of the Case and of its assertions plus an assertion count, as plain data, without parsing Case source. Controls' soak counts runs on distinct revisions and needs each run's revision, run id, producer and completeness as facts.

## PLAN

1. The declaration (`I53`, `F178`): `kaal-testing/interfaces` exports `interfaces()`, pure plain data, one entry for each of `run-report`, `expectations`, `observation`, `identity` and `exit`, each with the schema it produces, how to reach it (`via`), what it guarantees, what it never says and the facts a consumer may read.
2. The declaration holds (`F179`): for every entry, every export it names resolves through the package's `exports` map, the producer of a schema returns a document of that schema, and the commands exit as declared. Proven on the package as it is, not on its source.
3. Case fingerprints (`F180`): `collectCases` gives each Case `fingerprint: { file, assertions, count }` and the observation record carries them in `evidence.fingerprints`, by Case id. `file` is the sha256 of the file's bytes; `assertions` is the sha256 of the normalized assertion calls in source order; `count` is how many there are. Testing says a fingerprint changed and never that a Case was weakened.
4. Run facts (`F181`): the facts a consumer needs to tell runs apart are the observation record's `evidence.revision`, `expectedRevision`, `runId`, `producedBy` and `execution.complete`, and the `observation` entry lists exactly those paths in `facts`. Testing counts nothing and says nothing about whether a series of runs is enough.
5. Abstract (`N39`): the declaration and the README section name no consumer and no meaning of a result.
6. Cases `testing/T427` to `testing/T432`, plain `.test.mjs` in their destination folders (the `C84` precedent), RED on this tree and GREEN in place in the DO:
   - `T427` (`testing/I53`, `F178` to `F181`, `N39`, `A64`): each placed file equals its draft in `interface.md`.
   - `T428` (`testing/F178`): `interfaces()` has the declared shape, the five ids in order, is pure and shares nothing between calls.
   - `T429` (`testing/F179`): each declared export resolves through `package.json` `exports`, each producer's document has the declared schema, each command with no arguments exits 2 with its usage, and `run` exits 0 on a report with a RED test.
   - `T430` (`testing/F180`): fingerprints on fixture Cases: a reformatted or commented Case keeps `assertions` and `count` and changes `file`; one assertion removed lowers `count` and changes `assertions`; a changed expected value keeps `count` and changes `assertions`; text that only looks like an assertion (in a string, a comment or a regular expression) is not counted; a duplicated id has no fingerprint; the record carries what `collectCases` computed, whatever the identity finding.
   - `T431` (`testing/F181`): from records of three revisions, one of them incomplete and one naming other content than the examined, a reader that knows only the declared `facts` of the `observation` entry can tell the runs apart and which are complete.
   - `T432` (`testing/N39`): `lib/interfaces.mjs` and the README section "Interfaces" name no consumer and no meaning of a result.
7. Evidence: all six RED on this tree; GREEN against a throwaway reference outside the repository (a copy of the package with `lib/interfaces.mjs`, the fingerprint in `lib/cases.mjs` and `lib/observe.mjs`, the export and one README section; not part of this PLAN and implying no wording of the DO).

## Boundary with the other capabilities

- **Testing** owns the declaration, the documents, the fingerprints and the run facts, and nothing about what they mean.
- **Controls** owns judging a fingerprint change against a Requirement, Intent or Architecture, counting a soak and deciding readiness. Controls' own Cases name the paths declared here.
- **Engineering** owns Placement: the lane that runs Testing for KAAL and reads these documents is Engineering's, not the Controls package's (Kai, 29 Nov: Controls has no dev dependency on Testing). Moving Controls' current lane there is for the Controls and Engineering owners.
- **Guard** runs suites and reads exit codes. It needs nothing from this Change: a suite is run with its own exit code, and Testing's `run` exit code is declared not to carry a verdict.

## Design questions

1. **Exit code and a verdict.** `kaal-testing run` exits 0 whenever a report was produced. A Guard check that wants a non-zero exit for RED or UNKNOWN can run the suite directly. Proposed: keep Testing without a verdict exit (the `exit` entry says so), as `mutate --strict` is the only exception. The alternative, a `--strict` on `run`, makes Testing a judge. Kai's call.
2. **Helper files.** `assertions` reads the Case file only. A Case that asserts through a helper (`lib.mjs`) can be weakened there without its own fingerprint moving. Proposed: say so in the `observation` entry's `never` and leave it; including local imports is a later, separate decision.
3. **Fingerprint of a Case without an id or with a duplicated id.** None. They stay findings, as today.
4. **Where `facts` live.** In the declaration, so a consumer reads the paths from Testing and does not hard-code them. Controls may name them in its Cases.

## Residual risks, kept visible

- A declaration can drift from the code. `F179` is the guard: a declared export, schema or exit that does not hold is a RED Case.
- `assertions` is a text fingerprint. A semantically equal rewrite of an assertion changes it. That is the safe side: Controls then judges.
