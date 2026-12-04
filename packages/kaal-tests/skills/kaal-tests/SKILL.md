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

- `0` every test passed.
- `1` a test failed (RED).
- `2` the tool itself failed.
- `3` UNKNOWN: the file holds nothing executable. The command prints `UNKNOWN: <file> has nothing executable`.

Report only what the command showed. Never invent a result.
