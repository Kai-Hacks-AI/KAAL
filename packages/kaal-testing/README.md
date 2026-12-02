# kaal-testing

KAAL Testing: how a capability's tests are designed and executed, and how their evidence is measured and reported. It is not part of Core. Core provides the `KAAL Capability` and `KAAL Skill` types and admission, and this capability joins through them.

```
capability/Testing.md                  the Capability Node, typed by Core's KAAL Capability
payload/Testing.md                     the Skill Node, typed by Core's KAAL Skill
skills/kaal-testing/                   the Agent Skill: SKILL.md
skills/kaal-testing/references/        findings.md
lib/coverage.mjs                       execution and evidence: kaal-testing/coverage
lib/inventory.mjs                      non-blank text lines: kaal-testing/inventory
lib/attribution.mjs                    CASE-owned file attribution: kaal-testing/attribution
lib/contracts.mjs                      contract evidence: kaal-testing/contracts
ownership.kaal.json                    Testing's own ownership claim (repository data, not delivered)
evidence.kaal.json                     Testing's own contract evidence mapping (repository data, not delivered)
```

The Node carries what Testing means to KAAL. The Agent Skill tells an Agent how to do the work and points to the Node. It assumes no host and names no particular system.

## What it teaches

A capability's evidence comes from three loops, and none stands in for another:
- **Architecture conformance:** the capability respects the boundaries it declares. This is verified mechanically where possible, and validated by an Agent or a person where not.
- **Capability acceptance:** the delivered capability behaves as its contract states.
- **Implementation:** internal behaviour, test first.

An invariant is tested exhaustively where it is owned, and its integration selectively where it is consumed.

Findings are verified failures, potential defects, architectural concerns or unknowns, and the kinds are never merged. A clean result shows only what its checks cover.

## Execution and evidence

`kaal-testing/coverage` runs a workspace's own tests under V8 coverage (c8) and measures which delivered files and lines they executed:

- `cover(workspace, delivered, { root, dir })` runs `npm test -w <workspace>` from `root`, counting only the `delivered` files the caller names, into a report directory the caller provides fresh: one already holding a summary is refused, and `cover` removes nothing. It resolves to line, branch and function coverage, each delivered file's executed and executable lines, and the delivered files never executed, or to a failure naming the workspace and the missing evidence.
- `evidence(workspace, root, text)` reads one c8 JSON summary into that evidence, or into that failure.

Which workspaces exist, building them and which files they deliver are packaging: the caller decides them. Commands, reads and every other host operation go through Hosting. Testing declares the only host modules its delivered code imports directly (`node:path`, `node:url`), and checks that declaration with Hosting's conformance inspection in its own tests. Coverage is evidence of executed code, not of correctness, and no percentage is required.

## Acceptance runs

`kaal-testing/acceptance` runs capabilities' acceptance scenarios against the packages as delivered. Each capability owns its scenarios and what they assert. They live in its workspace under `test/acceptance/*.test.mjs`. Building and packing each package exactly once is packaging: the caller does it and hands over a manifest, `{ name: { tarball, sha256, integrity } }`.

- **Discovery:** `discover(workspaces)` finds the scenarios by that convention.
- **Running:** `accept({ manifest, scenarios, run, cwd })` runs them in parallel. `run` is a missing or empty directory, which Testing initializes with the manifest, a ledger and the hosts. An empty scenario list is refused before anything is written or run, since the runner would otherwise discover tests of its own.
- **Outcome:** the result keeps the runner's own exit status apart from `passed`. `passed` is false whenever there is a verified failure, even if the runner exited 0. Unknowns stay in the findings and do not decide `passed`; a gate that wants them to fail says so itself.
- **Installing:** in a scenario, `install(names)` installs the manifest's tarballs into a fresh host of its own under the run, and records what it consumed. A tarball that no longer holds the bytes packed for it is refused. A scenario never builds or packs.
- **Findings:** `findings(...)` reads the ledger, and npm's record of what each host holds, into findings. These are verified failures:
  - bytes other than the packed tarball;
  - a package this run did not pack;
  - a host holding a packed package from elsewhere;
  - a host shared by two installations;
  - a scenario that installed nothing;
  - a host whose record cannot be read;
  - a failed scenario run.
- **Unknowns:** two things stay unknown, never passed:
  - whether the hosts lie physically outside the repository, until Hosting offers a portable containment contract;
  - installations a scenario makes without `install()`.

Whether any package was rebuilt, or a tarball changed during the run, is packaging's to check.

## Non-blank text lines

`kaal-testing/inventory` counts the files a caller lists. The metric is broad on purpose: a **non-blank text line** is any line with a non-whitespace character in any text file, whether code, Markdown, YAML, JSON or configuration. It is not executable lines of code, and it is never a denominator for coverage.

`inventory(files)` takes `{ path, bytes }` for each file and returns every file once, with how it was counted:
- **text:** its non-blank lines;
- **binary:** NUL bytes or not UTF-8, so no text lines;
- **excluded:** for example a `package-lock.json` generated by npm. It is counted, shown with its reason, and kept out of the total.

Which files exist is the caller's answer. The count says how much text is tracked, not what runs or who owns it.

## CASE-owned attribution

`kaal-testing/attribution` attributes an inventory's files to the Capabilities, Agents, Skills and Extensions that claim them. Testing owns how claims are read, resolved and reported, with one rule for all four kinds. Each owner owns its own claim.

- **A claim** is an ownership file named `ownership.kaal.json`, kept in its owner's own tree and found by that name. There is no central list. It names one typed owner: its CASE kind (`capability`, `agent`, `skill` or `extension`) and the exact `{ name, id }` of its own Node. It lists repository-relative path patterns. A pattern is a file path, or a directory path ending in `/` that covers everything beneath it. Patterns are literal: there are no wildcards.
- **Scope:** an ownership file's scope is the directory holding it. Every pattern must lie within that scope, so an owner claims only within its own tree. An ownership file with a pattern outside its scope is a verified failure and claims nothing.
- **Resolution:** the caller supplies the admitted CASE Nodes with their kinds, from Core. A claim resolves only when its kind, name and id all match one of them. Otherwise it is a verified failure, and its paths stay unassigned. So is an ownership file that does not read. An owner keeps the kind Core gives it: a Skill is never counted as a Capability.
- **Host boundary:** Testing takes the inventory and the ownership files' bytes as given. Listing the files, reading their bytes and every host path operation are the caller's, through Hosting. Testing compares the declaration's repository-relative strings as written. A claim is a declaration: it attributes the tracked paths it names, within its scope, and nothing more.
- **Attribution** of each file:
  - claimed by exactly one owner: that owner's;
  - claimed by none: unassigned;
  - claimed by two or more: an architectural concern naming every claimant. It is not attributed by precedence, proximity or splitting. It is listed among the conflicts and counted as unassigned until the claims are fixed.
- **Stale claims:** a pattern that matches no inventoried file is a potential defect.
- **Accounting:** the repository's non-blank text lines always equal the singly attributed lines plus the unassigned lines. Binary and excluded files are attributed but carry no lines.

`attribute(inventory, claimFiles, owners)` returns each owner's kind, files and lines, the unassigned and conflicting files, and every finding. A package or a directory is never taken as ownership: a capability may be delivered in any number of packages, or none, and a file belongs to an owner only when that owner claims it. Ownership is structural. It says which responsibility a file belongs to, not who is accountable for it or who verified it.

## Reconciled report

`kaal-testing/report` puts the two dimensions side by side. Neither is derived from the other.

- **Package dimension:** each workspace's delivered JavaScript, executed by that workspace's own tests, from `cover`.
- **Ownership dimension:** each owner's files and non-blank text lines, from `attribute`, unchanged.
- **Reconciliation:** a delivered file joins an owner only when attribution gives that exact tracked path to exactly one owner. Every delivered file gets exactly one status:
  - **attributed** to its owner;
  - **unclaimed**;
  - **conflicting claims**;
  - **no tracked identity**, for a delivered file Git does not track, such as built output. No source is guessed for it.
- **Metrics:** an owner's delivered files report executable lines executed, as V8 coverage counts them, beside its non-blank text lines. No ratio of one to the other is formed. A file in a workspace whose coverage failed counts as not measured, and the failure is a verified failure.

`report(attribution, coverage)` takes `attribute`'s result and one coverage result per workspace, and returns the ownership dimension, the package dimension, the reconciliation per owner and per status, and every finding.

## Contract evidence

`kaal-testing/contracts` reads what a capability's own mapping shows about its contracts in one run. The capability owns the mapping, `evidence.kaal.json` beside its ownership claim. Each entry quotes one of its authoritative statements verbatim, pinned by the quote's sha256, and offers conformance or acceptance tests for it, each pinned by its file's sha256 and its full suite path. Implementation tests are never offered. Each entry also states the inference from those tests to the statement, its limits, and a review record or `null`.

- **Mechanical facts:** the statement is present verbatim, and each test file holds its pinned bytes.
- **Judgment:** the inference is "proposed, not reviewed". A review record in the mapping is the owner's own claim, so it is reported as declared, not verified, and as stale once a pin changes.
- **Unknown, never a pass:** every offered test. No per-test result is accepted from any record, however exactly it names the file, its hash and the test: a record is a claim, not an observation of a run. Per-test results need a runner execution with established provenance, which does not exist yet.

`problems(mapping, owner)` says why a mapping does not read. `classify(mapping, files)` classifies each statement, and every statement is unknown, with its reason. None is reported as met, and there is no percentage, ratio or gate. Nothing here runs a test.

## Expected failures

A register of expected failures is a list that someone else keeps: `{ "schema": "kaal-testing/expected-failures@1", "expected": [{ "id": "<a test id from a run report>", "reference": "<opaque text>" }] }`, with unique ids. `kaal-testing run --expect <register.json> <test files>` adds an `expectations` part to the run report and changes nothing else in it. Each registered id is listed as `held` (observed RED, as expected), `notHolding` (observed GREEN: the entry no longer describes the test and its owner removes it), `unconfirmed` (observed UNKNOWN) or `absent` (not in the run; `provisional`, with a reason, when its file was not run or its execution had problems). A RED that no entry lists is `unexpected`. `complete` repeats whether the run was complete. The same comparison is `compareExpectations(report, register)` from `kaal-testing/expectations`. It lists and decides nothing. An invalid register makes the command exit 2 without a report.

## Interfaces

`kaal-testing/interfaces` exports `interfaces()`: plain data that declares the documents Testing produces, how to reach each,
what each guarantees, what it never says and the facts a reader may take from it.
Each declaration is proven on the shipped package by a Case.
The record of observation carries a fingerprint for each Case: `{ file, assertions, count, scanner, coverage }`.
A count is bounded by the scanner that made it. The one scanner, `javascript-node-assert@1`, reads `.mjs` files for `assert(...)` and `assert.<name>(...)` calls in the file itself. It does not recognise other assertion libraries, assertions in helper files, Cases that delegate judgement to an external program, or other languages. A `coverage` of `none-recognised` means the scanner found no call it recognises, which is not "no assertions"; `unsupported` means no scanner reads that file, and `assertions` and `count` are `null`. The scanners are declared in the `observation` entry of `interfaces()`.
The record states two separate facts: `evidence.execution.complete` (every requested file ran to the end; `null` when the report cannot be read) and `evidence.intact` (the evidence is what was asked for and of what was examined). Neither is derived from the other. A Case is GREEN only if the evidence is intact and its file ran.

`kaal-testing run` prints its report and then exits `0` when every test is GREEN and the execution is complete, `1` when a test is RED, `3` when nothing is RED but the run cannot be judged (an UNKNOWN test, or an incomplete execution such as a stopped file or a file with no test), and `2` for invalid input, with no report. `observe` and `observe-at` exit `0` whenever they wrote their record. No exit code says whether a result is acceptable.

## Boundaries

Testing keeps no registry. Its execution runs a capability's own cases as that capability defines them, and adds none.

Each capability owns its contracts and its cases. The obligation to demonstrate them belongs to the capability and its engineering. So do builds, packaging, and when checks run and what they gate.

## Register the Nodes

```sh
npx kaal register capability testing node_modules/kaal-testing/capability
npx kaal register skill kaal-testing node_modules/kaal-testing/payload
```

## License

MIT. See `LICENSE`. The license covers this package's contents only.

## Duplicate evidence and one execution per file

`kaal-testing/duplicates` exports `duplicates(execution)` and `schedule(requests)`. These pure functions run nothing, keep no cache, choose no verdict and authenticate no observation.

`duplicates({ runs })` reads observed Case rows `{ case, file, sha256, subject, platform, node, ms, by? }`, nested initiators included as `by`. Only the same Case, path, file bytes, subject digest, platform and Node in one execution can be a duplicate. Malformed evidence is `unknown`; otherwise the result is `challenged` or `unchallenged`. Challenges name the Case owner, re-runners and duration beyond its fastest one run. A challenge never changes an outcome.

`schedule([{ by, files: [{ path, sha256 }], subject, platform, node }])` returns `{ runs, reads, findings }`. Each distinct file/bytes/subject/platform/Node runs once, and each requester reads that run by index. Invalid requests produce findings and no schedule; an invalid empty plan is not completed assurance. Every reader must retain the original failure or uncertainty.

The caller establishes the execution boundary and all relevant conditions, acquires original observations and binds each read to them. Independently required jobs, attempts, hosts, fresh consumers and assurance contexts use separate calls even when their tuple matches. This API provides no cross-process private-observation transport or permission to reuse provenance. Engineering lane integration and measured CI improvement are separate work; no current CI saving is claimed by delivering the API.

## Case catalog and observing Cases

`kaal-testing/cases` exports `readCase(text)` and `collectCases(root)`. `collectCases(root)` is asynchronous and lists the tree through Hosting alone (`list` with `skip` and `links`, then `readFile`); it lists every file named `T<n>.test.mjs` or `T<n>.red.mjs` under `root`, wherever it sits, except under `node_modules` and `.git`, as `{ id, file, tests, parked }` (parked for `.red.mjs`). It reads the files as text in either quote form, never imports or runs one, and sorts the list so a tree gives the same list in any order. A file with no id (`no-id`) and an id declared by several files (`duplicate-id`) are returned as `findings`; neither is dropped silently.

`kaal-testing/observe` exports `observeCases({ report, cases, findings, form, revision, expectedRevision, runId, producedBy })`, pure over a run report (`kaal-testing/run-report@1`) and the catalog. It returns `{ observed, evidence }`: `observed` is `{ "<id>": "GREEN" | "RED" | "UNKNOWN" }`, the map a hold judge reads, and `evidence` holds the revision, run id, who produced it, the reason for each Case that is not GREEN, the tests of files the catalog does not list, and `catalog.complete`. A Case is GREEN only when its own file was run, has at least one test, every test is GREEN and no problem names the file. A report that is missing, of another revision, without a run id, or incomplete with no problem to say where makes every Case UNKNOWN. A duplicate id stays in the map as UNKNOWN. `catalog.complete` is false when a file has no id, an id is duplicated, or a `kaal-testing/case-form@1` report passed as `form` says a Case's identity is wrong (`case-id`, `id-differs`, `duplicate-id`); a consumer must not pass on an incomplete catalog.

`kaal-testing observe [--root dir] --report run-report.json [--form-report case-form.json] --revision sha --expect-revision sha --run-id id --produced-by who --observed file --evidence file` writes those two files. It exits 0 whenever both were written, RED and UNKNOWN included, and non-zero only for invalid input. Nobody takes a verdict from the exit code. A report produced by the pull request itself is evidence, not enforcement.

`kaal-testing/observation` exports `observeAt({ root, files, revision, expectedRevision, runId, producedBy })`, which runs the files, reads the catalog and returns one record `{ schema: 'kaal-testing/observation@2', observed, evidence }`, and the pure `assembleObservation({ report, requested, cases, findings, ... })`. `observed` and `evidence` are exactly what `observe` gives; `evidence.execution` adds `requested`, `ran`, `complete` and `problems`, and `evidence.integrity` lists what is wrong with a run report that is not what was asked for (a file missing or not requested, a test of an unrequested file, a repeated test id, not a run report): every Case is then UNKNOWN and the catalog is not complete. `kaal-testing observe-at [--root dir] --revision sha --expect-revision sha --run-id id --produced-by who --out dir [--report run-report.json] <files…>` writes `dir/observation.json`; with `--report` it assembles from a report produced elsewhere (a run that executed candidate code) and runs nothing. It exits 0 whenever the record was written, and 2 for invalid input with nothing written. The record is evidence for a reader and decides no verdict; a well formed report that lies about a verdict is not detected.

`kaal-testing/mutate` exports `runMutants({ root, spec, timeoutMs })`. `kaal-testing mutate [--root dir] --spec mutants.json --out dir [--timeout ms] [--strict]` reads a spec of schema `kaal-testing/mutants@1` (`mutants` of `id`, `file`, `find`, `replace`, `cases`, optional `claim`; optional `copy`), runs the Cases on an unmutated scratch copy and then on each mutant in its own scratch copy, and writes `dir/mutation-report.json` (`kaal-testing/mutation-report@1`). A mutant is `killed` when a test is RED by assertion, `survived` when the run is complete and every test is GREEN, `invalid` when `find` is absent, repeated or equal to `replace` or the baseline is not ok, and `unresolved` otherwise (a non-assertion error, an import failure, a timeout, an incomplete run). `survivors` names the survivors and `complete` is true only when the baseline is ok and every mutant is killed or survived. It exits 0 whenever the record was written and 2 for an invalid spec with nothing written; with `--strict` it writes the same record and then exits 1 unless the baseline is ok and every mutant is killed (a patch that does not apply, a survivor and an unresolved mutant each end in 1). `root` is never changed. The record decides no verdict; mutants are given, not generated.

`kaal-testing/identity` exports `checkIdentity({ recorded, examined })`, pure, which returns `{ ok, findings }`. An identity is an opaque string with at least one character that is not whitespace; no format is assumed and two identities are equal when the strings are equal. `examined` is the identity of the content the consumer examined, `recorded` the identity a record names. The findings are `examined-identity-missing`, `recorded-identity-missing` and `recorded-not-examined` (both given and different). `assembleObservation` applies it with `revision` as the recorded and `expectedRevision` as the examined identity: a finding goes into `evidence.integrity`, every Case is UNKNOWN and the catalog is not complete; a record whose identities are equal is unchanged. The command `observe-at` keeps its flags (`--revision`, `--expect-revision`). Testing reads no source and assumes no Git concept; the provider of content and provenance supplies the identity, and the check does not know what was examined.
