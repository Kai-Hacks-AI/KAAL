# C85 interface

Drafts of the files the DO places under `engineering/testing/`, following `packages/kaal-engineering/skills/kaal-engineering/references/package-layout.json`. Each draft matches its placed file after the DO.

## Draft of I53.md

`````
---
id: testing/I53
title: Consumers rely on declared Testing interfaces
---
# testing/I53 Consumers rely on declared Testing interfaces

Contract: what an adopter of Testing may rely on is declared by Testing, in one place it can read as data, and each declaration is proven through the package, not through its source. The declared interfaces are the documents Testing produces (the run report, the comparison with a register of expected failures, the observation record of the Cases of a revision), the check of an examined identity, and what the exit codes of the commands do and do not say. For each, Testing says what it guarantees and what it never says. A consumer reads the declaration and the documents and builds its own judgement on them. Testing names no consumer and decides nothing: not whether a result is acceptable, not whether a series of runs is enough, not whether an assertion was weakened. A change to a declared document is a change of its schema name.
`````

## Draft of F178.md

`````
---
id: testing/F178
title: interfaces declaration
kind: functional
serves: [testing/I53]
---
# testing/F178 interfaces declaration

`kaal-testing/interfaces` exports `interfaces()`, pure and deterministic, which returns `{ schema: 'kaal-testing/interfaces@1', interfaces }`. `interfaces` lists, in this order, one entry for each of `run-report`, `expectations`, `observation`, `identity` and `exit`. An entry is `{ id, schema, via, guarantees, never, facts }`. `schema` is the schema name of the document Testing produces (`kaal-testing/run-report@1`, `kaal-testing/expectations@1`, `kaal-testing/observation@1`) and `null` for `identity` and `exit`. `via` is `{ exports, commands }`: each export is written `<specifier>#<name>` with a specifier from the package's own `exports` map, each command is `kaal-testing <command>`. `guarantees` and `never` are non-empty lists of plain sentences. `facts` lists the dot paths into the document a consumer may read as facts, and is empty where the entry has none. The value is plain data: it is equal after a JSON round trip, and a call shares nothing with another.
`````

## Draft of F179.md

`````
---
id: testing/F179
title: declared interfaces hold
kind: functional
serves: [testing/I53]
---
# testing/F179 declared interfaces hold

Every entry of `interfaces()` holds on the package as it is shipped. Each name in `via.exports` resolves through the package's `exports` map to a module that exports a function of that name. The producer of an entry with a `schema`, run on a fixture, returns a document whose `schema` is that name. Each command in `via.commands`, run with no arguments, exits `2` and prints its usage. `kaal-testing run` prints its report on standard output and then exits `0` when every test is GREEN and the execution is complete, `1` when a test is RED, `3` when nothing is RED but the run cannot be judged (an UNKNOWN test or an incomplete execution, such as a file that was stopped or had no test), and `2` for invalid input, with no report. RED outranks inability to judge. `observe` and `observe-at` exit `0` whenever they wrote their record; `mutate` exits `1` only with `--strict`. The `exit` entry says this, and says that no exit code says whether a result is acceptable: the exit reports the outcome of this run and a consumer decides. A declared export, schema or exit that does not hold is a failure of the Case that proves it and never an edit of the declaration.
`````

## Draft of F180.md

`````
---
id: testing/F180
title: Case fingerprints
kind: functional
serves: [testing/I53]
---
# testing/F180 Case fingerprints

`collectCases(root)` gives each Case it lists `fingerprint: { file, assertions, count, scanner, coverage }`, computed from the text it already reads, and `observeCases` carries them in the record as `evidence.fingerprints`, an object keyed by Case id, whatever the identity or run findings of the record. `file` is the sha256 of the file's bytes, in lower-case hexadecimal. `assertions` is the sha256 of the assertion calls of the file, in source order, each normalized and joined by a line feed. An assertion call is a call whose callee is `assert` or `assert.` followed by one or more names, at any depth, in code: text in comments, in strings, in regular expressions and in the text of a template literal outside `${}` is not scanned, code inside `${}` is. A call is normalized by removing comments and every whitespace character outside string literals, regular expressions and template text, except one space between two word characters. `count` is the number of assertion calls. `scanner` is the id of the scanner that read the file (`javascript-node-assert@1` reads `.mjs` files) and `coverage` says how far that reading goes: `recognised` (count of 1 or more), `none-recognised` (the scanner read the file and found no call it recognises; a count of 0 here says nothing about whether the Case asserts, because other assertion libraries, assertions in helper files, Cases that delegate judgement to an external program and other languages are not recognised) or `unsupported` (no scanner reads the file: `assertions`, `count` and `scanner` are null). The `observation` entry of `interfaces()` declares each scanner with its language, extensions, what it recognises and what it does not, equal to the scanners the code has. A scanner for another language is a later Change and no format is universal. The same bytes give the same fingerprint. A Case with no id or a duplicated id has none. Testing records that a fingerprint differs between two records and never says that a Case was weakened.
`````

## Draft of F181.md

`````
---
id: testing/F181
title: run facts
kind: functional
serves: [testing/I53]
---
# testing/F181 run facts

The observation record states, as facts a consumer can read without asking Testing, which identity the record names (`evidence.revision`), which identity it was asked about (`evidence.expectedRevision`), the id of the run (`evidence.runId`), who produced it (`evidence.producedBy`) whether the execution was complete (`evidence.execution.complete`: true when the report is readable, every requested file is named by it and it says complete; false when it is readable and a requested file did not run to the end; null when the report cannot be read) and, as a separate fact, whether the evidence was intact (`evidence.intact`: true when `evidence.integrity` has no finding, including the identity check). Neither is derived from the other: a record can be complete and not intact (it names other content than the examined), incomplete and intact (one file was stopped; the Cases of files that ran keep their state), or neither. A Case is UNKNOWN whenever the evidence is not intact or its file did not run. The `observation` entry of `interfaces()` lists exactly these six paths in `facts`. Two records of runs on two identities can be told apart by these facts alone. Testing counts no runs, compares no records and says nothing about whether a series of runs is enough.
`````

## Draft of N39.md

`````
---
id: testing/N39
title: interfaces abstract
kind: non-functional
serves: [testing/I53]
---
# testing/N39 interfaces abstract

The declaration and the text about it name no consumer of Testing and no meaning of a result. `lib/interfaces.mjs` and the README section "Interfaces" do not name Controls, Guard, Release, Review, Engineering, an App, a flag, a gate, a ratchet, a merge, a promotion or a soak, and no sentence says what a result is worth to any of them. Testing says what it produces and what it never says; what follows from it belongs to whoever reads it.
`````

## Draft of A64.md

`````
---
id: testing/A64
title: interfaces
serves: [testing/F178, testing/F179, testing/F180, testing/F181, testing/N39]
---
# testing/A64 interfaces

`lib/interfaces.mjs` is static plain data behind one pure function and imports nothing; the package gains one export, `./interfaces`. The fingerprint is a pure function of a Case file's text added to `lib/cases.mjs`, which already reads each Case file through Hosting, so the fingerprint adds no file access and no import; `collectCases` puts it on each Case it lists, and `lib/observe.mjs` copies the fingerprints of the Cases it is given into `evidence.fingerprints`. The assertion scan is one small scanner over the text that skips comments, strings, regular expressions and template text, as Testing's other readers of Case text do. The run facts are fields the observation record already has; the declaration only names them. The README gains a section "Interfaces" in the abstract words of N39 and the Skill points at it. `F179` is the guard against drift between the declaration and the code: each entry is proven on the package as shipped.
`````
