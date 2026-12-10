---
name: kaal-tests
description: Verify an executable (a workflow step, script or guard) by running its real text with the environment faked, and read a test result as GREEN, RED or UNKNOWN. Use when checking that something works, when a check does not pass, or when running one consumer-provided Node test.
---

# KAAL TESTS

TESTS = Tracing Enabled Smart Testing System. Smart means knowing what was expected, what was executed and what was not.

## Way of working

1. **Run the real thing.** Run the actual text of the step, script or guard (the shell, the jq, the decision logic) and fake only the environment around it: files, variables, external systems and their answers. A Case that only shows that code is present is not evidence that it works. Validate the fakes against what the external system was observed to do, not against what the implementation assumes: a fake that copies the code's assumption proves only that the code agrees with itself. Example: [worked-example](references/worked-example/README.md), where one unclosed parenthesis in a jq program passes every check that reads the file and fails the first time it is run.
2. **Three scenarios for every decision.** Success, failure and inconclusive. Inconclusive is its own outcome (UNKNOWN) and never passes.
3. **Prove the stop.** When a prerequisite is unmet, show that what comes after does not run: no output written, later rows skipped. Do not assume it from the order of the steps.
4. **UNKNOWN is never GREEN and never FAIL, and ERROR is not FAIL.** Missing or incomplete evidence is UNKNOWN. A failed assertion is RED and nothing else. A step that cannot run at all (a syntax error, a crash) is an execution ERROR, not a verification FAIL. Report completeness apart from outcomes.
5. **One context per Case, beside its target.** A Case verifies targets of its own package only, tests through the public interface, and does not run or read another Case. Engineering owns the harness that runs workflow steps and the static gate; HOSTS and PACKAGES own the fakes of their behaviour. Look there before building one.
6. **When a check does not pass, use the right Skill.** A failing row names the verdict and the Skill that applies. Open that Skill, reproduce the failure locally with it, and read the outcome as above. The pointer guides the investigation; it does not authorize remediation, and a change still goes through its own PLAN.

Nothing below is required to follow this. The commands are a help for a consumer that wants one report of Case outcomes.

## The command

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

## Writing a Test Case

A Test Case defines verification. It exercises the capability it verifies, and it does not execute or read another Case: the Runner executes Cases and the Observer reports them. It starts with a frontmatter comment (`id`, `guid`, `verifies: [guid]`) and sits in the same folder as every target it verifies, in its own package. Do not store a link from a target back to its Case, and do not run or read another Case. A requirement Case tests only through the package's public interface (CLI or exported API), never through internals, paths or layout, so it stays stable while the architecture changes.

```sh
node .kaal/kaal-tests/scripts/kaal-tests.mjs check-test-cases <package-dir>
```

prints `{ "schema": "kaal-tests/check-test-cases@1", "violations": [ { "file", "rule" } ] }`: facts only, no verdict. Rules: `runs-another-case`, `reads-case-output`, `stored-reverse-link`, `case-not-beside-target`, `case-without-verifies`, `unresolved-verifies`, `target-without-id-or-guid`, `unverified-target`, `case-id-invalid` (a Case id must be `TC<n>`). Exit `0` whenever the scan ran.

Report only what the command showed. Never invent a result.
