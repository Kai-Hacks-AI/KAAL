# C85 change

## Finding

Kai (29 Nov, 30 Nov): observed-RED has one producer, Testing, and what helps Controls should be implemented; Controls consumes Testing's evidence and decides, and the Controls package takes no dependency on Testing. For that to hold, the interfaces an adopter relies on must be stated by Testing and proven, not inferred from a consumer's use of them.

What is on `main` (checked 29 Nov, `origin/main`): `runCases` and `kaal-testing run` produce `kaal-testing/run-report@1`; `compareExpectations` and `run --expect` produce `kaal-testing/expectations@1`; `observeAt`, `assembleObservation` and `observe-at` produce `kaal-testing/observation@1`, with `evidence.revision`, `expectedRevision`, `runId`, `producedBy` and `execution.complete`; `checkIdentity` checks an examined identity. All of it is described in the README and none of it is declared as data. `kaal-testing run` exits `0` whenever a report was produced and `2` for invalid input; only `mutate --strict` can exit `1`. The CPO decided that is wrong for `run`: its exit must say what the run found. Nothing in the package records a fingerprint of a Case.

Two consumers asked for something here. Controls' `tdd` strategy (C222) compares a Case against the base and needs, for each Case id, a fingerprint of the Case and of its assertions plus an assertion count, as plain data, without parsing Case source. Controls' soak counts runs on distinct revisions and needs each run's revision, run id, producer and completeness as facts.

## PLAN

1. The declaration (`I53`, `F178`): `kaal-testing/interfaces` exports `interfaces()`, pure plain data, one entry for each of `run-report`, `expectations`, `observation`, `identity` and `exit`, each with the schema it produces, how to reach it (`via`), what it guarantees, what it never says and the facts a consumer may read.
2. The declaration holds (`F179`): for every entry, every export it names resolves through the package's `exports` map, the producer of a schema returns a document of that schema, and the commands exit as declared.
   The `run` exit is part of the contract (CPO review): the report is written to standard output, then `kaal-testing run` exits `0` when every test is GREEN and the execution is complete, `1` when a test is RED, `3` when nothing is RED but the run cannot be judged (an UNKNOWN test, or an incomplete execution such as a stopped file or a file with no test), and `2` for invalid input, with no report. RED outranks inability to judge. This is Testing reporting the outcome of its own run, not a policy: whether a result is acceptable stays with the consumer. `--expect` changes nothing about the exit (it follows the observed counts, not the register). `observe` and `observe-at` keep exit `0` whenever they wrote their record, and `mutate --strict` keeps `1`. Proven on the package as it is, not on its source.
3. Case fingerprints (`F180`): `collectCases` gives each Case `fingerprint: { file, assertions, count, scanner, coverage }` and the observation record carries them in `evidence.fingerprints`, by Case id. `file` is the sha256 of the file's bytes; `assertions` is the sha256 of the normalized assertion calls in source order; `count` is how many there are. Testing says a fingerprint changed and never that a Case was weakened.
4. Run facts (`F181`): the facts a consumer needs to tell runs apart are the observation record's `evidence.revision`, `expectedRevision`, `runId`, `producedBy` and `execution.complete`, and the `observation` entry lists exactly those paths in `facts`. Testing counts nothing and says nothing about whether a series of runs is enough.
5. Abstract (`N39`): the declaration and the README section name no consumer and no meaning of a result.
6. Cases `testing/T427` to `testing/T432`, plain `.test.mjs` in their destination folders (the `C84` precedent), RED on this tree and GREEN in place in the DO:
   - `T427` (`testing/I53`, `F178` to `F181`, `N39`, `A64`): each placed file equals its draft in `interface.md`.
   - `T428` (`testing/F178`): `interfaces()` has the declared shape, the five ids in order, is pure and shares nothing between calls.
   - `T429` (`testing/F179`): each declared export resolves through `package.json` `exports`, each producer's document has the declared schema, each command with no arguments exits 2 with its usage, and `run` exits `0` on an all-GREEN report, `1` on a RED one (also when another test is UNKNOWN), `3` on an UNKNOWN one, on one with a stopped file and on a file with no test, and `2` on invalid input with no report; the report is on standard output in every case but `2`, and the `exit` entry names the four codes and says no exit code says whether a result is acceptable.
   - `T430` (`testing/F180`): fingerprints on fixture Cases: a reformatted or commented Case keeps `assertions` and `count` and changes `file`; one assertion removed lowers `count` and changes `assertions`; a changed expected value keeps `count` and changes `assertions`; text that only looks like an assertion (in a string, a comment or a regular expression) is not counted; a duplicated id has no fingerprint; the record carries what `collectCases` computed, whatever the identity finding.
   - `T431` (`testing/F181`): from records of three revisions, one of them incomplete and one naming other content than the examined, a reader that knows only the declared `facts` of the `observation` entry can tell the runs apart and which are complete.
   - `T432` (`testing/N39`): `lib/interfaces.mjs` and the README section "Interfaces" name no consumer and no meaning of a result.
7. Evidence: all six RED on this tree; GREEN against a throwaway reference outside the repository (a copy of the package with `lib/interfaces.mjs`, the fingerprint in `lib/cases.mjs` and `lib/observe.mjs`, the export and one README section; not part of this PLAN and implying no wording of the DO).

## Boundary with the other capabilities

- **Testing** owns the declaration, the documents, the fingerprints and the run facts, and nothing about what they mean.
- **Controls** owns judging a fingerprint change against a Requirement, Intent or Architecture, counting a soak and deciding readiness. Controls' own Cases name the paths declared here.
- **Engineering** owns Placement: the lane that runs Testing for KAAL and reads these documents is Engineering's, not the Controls package's (Kai, 29 Nov: Controls has no dev dependency on Testing). Moving Controls' current lane there is for the Controls and Engineering owners.
- **Guard** runs suites and reads exit codes. It needs nothing from this Change: it can read `kaal-testing run`'s exit code, which now says passed, failed or could not be judged, and decide what that means for a route.

## Design questions

1. **Exit code and a verdict.** Decided by the CPO review: `run` exposes the outcome through its exit code (`0`, `1`, `3`, `2` above), and the report stays machine-readable on standard output. Open details, proposed: `3` rather than reusing `1` so a consumer can tell failed from not judged; RED outranks UNKNOWN; `run --expect` keeps the same exit (the register is a comparison, and its `unexpected` list is in the report). Backward compatibility is below.
2. **Helper files.** `assertions` reads the Case file only. A Case that asserts through a helper (`lib.mjs`) can be weakened there without its own fingerprint moving. Proposed: say so in the `observation` entry's `never` and leave it; including local imports is a later, separate decision.
3. **Fingerprint of a Case without an id or with a duplicated id.** None. They stay findings, as today.
4. **Where `facts` live.** In the declaration, so a consumer reads the paths from Testing and does not hard-code them. Controls may name them in its Cases.

## Backward compatibility of the `run` exit

Today `run` exits `0` on RED and UNKNOWN. After the DO it exits `1` and `3`. What relies on the old behaviour, found on `main`:

- `.github/workflows/controls-act.yml` runs `kaal-testing run ... > run-report.json` and then `observe`. Under the default shell the step fails on exit `1` or `3`, and a RED Case in the carried Changes is expected there (that is the evidence). That step is Release's and Controls' and needs its own change (read the report, not the exit); this PLAN changes no workflow, and the DO must not reach `main` before that step is ready. A WIRE-class change needs its own go.
- Testing's own tests assert the old exit (`T368` asserts `0` on a RED report and on a stopped file, and `T368` also asserts `0` on the `--streams` run, which may hold a RED); they change in the DO, owned by Testing, to the new codes.
- The README and the Skill describe `run` as exiting `0` whenever a report was produced; the DO corrects both.
- Any adopter that reads only the exit code `0` as "a report was produced" will see `1` or `3`. The package is unpublished, so no published consumer exists; KAAL's own consumers are the ones above. If another consumer turns up, the DO is held until it is listed.
- The `exit` entry of `interfaces()` is the contract from then on, and a change to it is a change of the schema name.

## Residual risks, kept visible

- A declaration can drift from the code. `F179` is the guard: a declared export, schema or exit that does not hold is a RED Case.
- `assertions` is a text fingerprint. A semantically equal rewrite of an assertion changes it. That is the safe side: Controls then judges.

## Amendment (CPO review of #3361, B6)

Two findings; the declared interfaces are preserved (additions only; entries, order, schema names, reach, run-report and exit guarantees unchanged).

1. **Fingerprint coverage is bounded by language and framework.** `fingerprint` gains `scanner` and `coverage` (`recognised`, `none-recognised`, `unsupported`); `lib/cases.mjs` exports `SCANNERS` (one: `javascript-node-assert@1`, `.mjs`, `assert` calls in the file) and the `observation` entry declares them, with what each does not recognise. A count of 0 under `none-recognised` is not "no assertions", and a file no scanner reads has null `assertions` and `count`. Neutral Cases that delegate judgement to an external harness are `none-recognised`; their evidence is the harness record (C88). Scanners for Rust and C# are a later Change, none is promised here.
2. **Execution completeness and evidence integrity are independent facts.** `evidence.execution.complete` states execution only (null when the report is unreadable); new `evidence.intact` states integrity; `evidence.integrity` stays the findings. Verdicts: integrity failure still makes every Case UNKNOWN; an incomplete but intact run keeps GREEN or RED for files that ran. The `facts` of the `observation` entry gain `evidence.intact` (six paths). No consumer on `main` reads the observation's `execution.complete`; `run` and `observe` exit codes do not change.

Cases: `T2212` (`F180`: coverage and scanner in the fingerprint and the record), `T2213` (`F178`, `F180`: declared scanners equal the code's, `never` states the bound), `T2214` (`F181`: the two facts across complete/intact, complete/not intact, incomplete/intact, unreadable), `T2215` (`F178`, `F179`: declared interfaces preserved by digest, facts only gain one path). Narrow edits: `T428` (an entry also has `scanners`), `T430` (fingerprint keys), `T431` (six facts), `observation.test.mjs` (complete is true or null, `intact` false, with integrity findings). The B6 hold stays: `controls-act.yml` must be adapted by Release before this reaches `main`; SYNC with C86 if second to promote.

### Amendment 2 (I53: a change to a declared document is a change of its schema name)

The observation record changes: `evidence.execution.complete` no longer folds in integrity (an identity mismatch used to make it false, it is now true and `evidence.intact` is false), `evidence.intact` is new, and each fingerprint has `scanner` and `coverage` (null `assertions` and `count` where unsupported). That is a change of a declared document, so its schema name changes: `kaal-testing/observation@1` becomes `kaal-testing/observation@2`, in `lib/observation.mjs`, the `observation` entry of `interfaces()`, the Cases that name it (`T411`, `T413`, `T424`, `T428`) and the placed text (`F175`, `F178`, `I50`, `A62`, README). `kaal-testing/run-report@1`, `expectations@1` and `interfaces@1` are unchanged (the declaration `interfaces@1` was never on `main`).

Compatibility: no alias and no dual writing; `observe` and `observe-at` write `@2` only. No consumer on `main` reads `observation@1` (checked by search of `main`); a consumer that reads `execution.complete` as the old combined fact must read `evidence.intact` as well, which is the consumer adaptation Release owns with the exit-code adaptation of `controls-act.yml`. `T2215` keeps its preserved digests except that of `observation`, whose schema is the one deliberate difference.

Runner audit (Testing is unconditional): `kaal-testing run` runs the files it is given and reports each leaf test's actual result; RED stays RED and exits 1 whether or not `--expect` is given (the register is compared, never applied). A node `skip` or `todo` is reported UNKNOWN with its reason (never GREEN, never hidden). The only suffix distinction is `.red.mjs` in `collectCases`, which lists a Case as `parked`; it changes no result and the runner does not read it. Nothing inverts or skips RED in the runner.

Amendment 3: `test/plan/run-cases/T364.test.mjs` asserted that a run with a file stopped from outside exits 0; under the exit contract of this Change an incomplete execution exits 3, so the assertion now reads 3 (observed RED on the CI Node 24 `Workspaces` job at DO head 5826666, GREEN after). The edit belongs to the exit-code change, not to the observation amendment.

## Ordering record (reconciliation, not a correct sequence)

The DO (#3361) merged into this collector at head `1b5fac6` before this PLAN amendment (#3719) had merged. The order the method requires is the reverse: the amendment first, then the DO that carries it. This amendment therefore does not precede the DO it amends. It reconciles the PLAN record with what the DO already implements and what its Cases, requirements and architecture already say: amendments 1 to 3 above describe the merged state, and nothing in them changes the merged DO. The sequence was not correct and this text does not claim it was.

Known facts, for the ACT: the CPO approved the DO without verifying that the amendment had merged; no Control stopped the merge of a DO whose PLAN amendment was still open; Testing pushed the DO amendment and the PLAN amendment as two PRs and did not hold the DO until the PLAN amendment merged. The ACT records this as an actual ordering failure and feeds it, as evidence, into the delivery-chain Control requirements that the CTO is to propose (PLAN approved before DO begins; DO merged into the PLAN branch only after the PLAN amendment; both phase decisions verified before collector merge). Promotion of C85 stays held until the consumer adaptation (Release, `controls-act.yml`) is on main.
