---
name: kaal-tests
description: Run one consumer-provided Node test and report GREEN, RED or UNKNOWN, and whether the run is complete.
---

# KAAL TESTS

From the consumer root, run:

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs run <test-file>
```

Use the test file the consumer gives you. Observe and report; do not judge or fix.

## Reading the outcome

- **GREEN**: the test ran and every assertion held.
- **RED**: an assertion failed, and nothing else. A failure seen before a crash stays RED.
- **UNKNOWN**: nothing reliable was observed. A thrown error (not a failed assertion), a skipped or todo test, a file that did not load and a file with nothing executable are UNKNOWN, never RED and never GREEN.

## Is the run complete?

A run is **not complete** when the file failed to load, the process exited early or crashed before the tests finished, or the file held no test. Say so next to the outcome. UNKNOWN or an incomplete run never counts as passing, so a suite is passing only when every file is GREEN and complete.

## Exit codes

`run`, `verify` and a usage error exit through the SHARES command contract; `kaal-tests.mjs help` shows the codes and their meaning, which this Skill does not restate. `run` reads the evidence of its one file and says one of four things:

- **PASS**: every test passed and the run is complete.
- **FAIL**: an assertion failed, even if the run then crashed.
- **UNKNOWN**: nothing reliable was observed: a thrown error, a skipped or todo test, a file that did not load, an early exit, or a file with nothing executable (the command prints `UNKNOWN: <file> has nothing executable`). A thrown error is UNKNOWN, never FAIL.
- **ERROR**: the command itself failed: a missing file, a missing argument, an unknown command.

FAIL, UNKNOWN and ERROR are different: an assertion failed, the evidence was not enough, or the command did not work. The test output is still printed. `check-test-cases` reports facts and exits with PASS whenever the scan ran.

## Verifying one Case or one run record

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs verify <guid> [<package-dir>]
node .kaal/kaal-tests/scripts/kaal-tests.mjs verify --record <run-record.json>
```

`observe` is a deprecated alias with the identical report and its former exit status (0 whenever a report was produced), removed before the stable `0.0.1`. `verify` exits through the same SHARES contract with one precedence: ERROR when the command itself failed, FAIL when a Case was observed RED (even beside incomplete evidence), UNKNOWN when nothing is RED but the evidence is incomplete or UNKNOWN, PASS only when the report is complete, non-empty and all GREEN. `kaal-tests.mjs help` lists the commands (the text comes from SHARES).

Both commands print the versioned report `kaal-tests/observer@1`: facts only, no verdict. `cases` (GREEN, RED, UNKNOWN), `execution` (succeeded, failed, not-run) and `complete` are three separate facts: an assertion failure alone is RED with execution succeeded; a thrown error or a crash is a failed execution; a pass beside a skipped or todo test is UNKNOWN. A record's `runs` section copies what the record states and reads the outcomes from each arm's own report; absent evidence is `evidence: absent`, never a result. Pass the report on as it is. Do not turn UNKNOWN into GREEN.

## Verifying a whole package

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs verify <package-dir>
```

finds every Case of the package (a test file whose frontmatter declares `verifies`), verifies each one as `verify <guid>` does, and prints one `kaal-tests/observer@1` report. A package with no Case gives an empty `cases` and `complete: false`. A Case file without a `guid` is reported by its path as UNKNOWN and not-run. Two Case files with one `guid` are refused: that guid is UNKNOWN and not-run, and neither file is run. A RED Case that ran completely does not make the report incomplete; an UNKNOWN or not-run Case does. The report holds no verdict: pass it on as it is.

## Writing a Test Case

A Test Case defines verification. It exercises the capability it verifies, and it does not execute or read another Case: the Runner executes Cases and the Observer reports them. It starts with a frontmatter comment (`id`, `guid`, `verifies: [guid]`) and sits in the same folder as every target it verifies, in its own package. Do not store a link from a target back to its Case, and do not run or read another Case. A requirement Case tests only through the package's public interface (CLI or exported API), never through internals, paths or layout, so it stays stable while the architecture changes.

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs check-test-cases <package-dir>
```

prints `{ "schema": "kaal-tests/check-test-cases@1", "violations": [ { "file", "rule" } ] }`: facts only, no verdict. Rules: `runs-another-case`, `reads-case-output`, `stored-reverse-link`, `case-not-beside-target`, `case-without-verifies`, `unresolved-verifies`, `target-without-id-or-guid`, `unverified-target`, `case-id-invalid` (a Case id must be `TC<n>`). It reports PASS whenever the scan ran.

Report only what the command showed. Never invent a result.
