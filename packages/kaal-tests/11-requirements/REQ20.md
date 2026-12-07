---
id: REQ20
guid: 19bc3f56-5514-4576-bda3-cda8809cd7a5
---

`kaal-tests run <test-file>` exits through the SHARES command contract, which TESTS does not restate, from the evidence of that one file with one precedence: ERROR when the command itself failed (for example the file does not exist); otherwise FAIL when an assertion failed, even if the run also crashed; otherwise UNKNOWN when nothing reliable was observed (a thrown error, a skipped or todo test, a file that did not load, an early exit, or a file with nothing executable); otherwise PASS when every test passed and the run is complete. The test output is still printed. An unknown command, a missing argument, or a scan that could not run exits ERROR. `check-test-cases` exits 0 whenever the scan ran. `observe` keeps its report and its former exit status as a temporary compatibility alias, to be removed before the stable `0.0.1`. Assertion failure, insufficient evidence and an execution error stay distinct.
