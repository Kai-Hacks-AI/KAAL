# Commands of kaal-tests

Instructions for the commands in this directory. The way of working and how to read an outcome are in `../SKILL.md`; these commands only help to get the facts. Every command explains itself with `help`. From the consumer root:

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs help
```

## Run one test file

From the consumer root, run:

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs run <test-file>
```

Use the test file the consumer gives you. Observe and report; do not judge or fix.

## Exit codes of `run`

- `0` every test passed.
- `1` a test failed (RED).
- `2` the tool itself failed.
- `3` UNKNOWN: the file holds nothing executable. The command prints `UNKNOWN: <file> has nothing executable`.

## Verifying one Case or one run record

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs verify <guid> [<package-dir>]
node .kaal/kaal-tests/scripts/kaal-tests.mjs verify --record <run-record.json>
```

`observe` is a deprecated alias with the identical report and its former exit status 0, removed before the stable `0.0.1`. `verify` exits through the SHARES command contract: `3` when the command itself failed, `1` when a Case was observed RED (even beside incomplete evidence), `2` when nothing is RED but the evidence is incomplete or UNKNOWN, `0` only when the report is complete, non-empty and all GREEN. `kaal-tests.mjs help` lists the commands (the text comes from SHARES).

Both commands print the versioned report `kaal-tests/observer@1`: facts only, no verdict. `cases` (GREEN, RED, UNKNOWN), `execution` (succeeded, failed, not-run) and `complete` are three separate facts: an assertion failure alone is RED with execution succeeded; a thrown error or a crash is a failed execution; a pass beside a skipped or todo test is UNKNOWN. A record's `runs` section copies what the record states and reads the outcomes from each arm's own report; absent evidence is `evidence: absent`, never a result. Pass the report on as it is. Do not turn UNKNOWN into GREEN.

## Verifying a whole package

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs verify <package-dir>
```

finds every Case of the package (a test file whose frontmatter declares `verifies`), verifies each one as `verify <guid>` does, and prints one `kaal-tests/observer@1` report. A package with no Case gives an empty `cases` and `complete: false`. A Case file without a `guid` is reported by its path as UNKNOWN and not-run. Two Case files with one `guid` are refused: that guid is UNKNOWN and not-run, and neither file is run. A RED Case that ran completely does not make the report incomplete; an UNKNOWN or not-run Case does. The report holds no verdict: pass it on as it is.

## Checking the package itself

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs verify self
```

runs the check this Skill ships, from this deployed copy alone, with no source tree. It prints one `kaal-shares/result@1` result and exits through the SHARES contract: `0` the check passed, `1` it failed, `2` the check is not there or did not run (UNKNOWN, never a pass), `3` wrong invocation.

## Checking Cases against the Case standard

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs verify standard <package-dir>
```

judges whether the Cases found under the directory conform to the Test Case standard and prints one `kaal-shares/result@1` result: `0` every Case conforms, `1` a Case violates it (each violation names the file and the rule in the diagnostics), `2` there is no Case to judge or the directory cannot be read (UNKNOWN, never a pass), `3` wrong invocation. It judges Cases only, never the objects they verify, and what a result means for a Change, Release or product is the consumer's to decide.

## Scanning for facts

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs check-test-cases <package-dir>
```

prints `{ "schema": "kaal-tests/check-test-cases@1", "violations": [ { "file", "rule" } ] }`: facts only, no verdict. Rules: `runs-another-case`, `reads-case-output`, `case-not-beside-target`, `case-without-verifies`, `unresolved-verifies`, `case-id-invalid` (a Case id must be `TC<n>`), and `stored-reverse-link` as a fact only, for a target that a Case verifies. Exit `0` whenever the scan ran.


Report only what the command showed. Never invent a result.
