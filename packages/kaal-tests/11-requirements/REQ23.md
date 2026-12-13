---
id: REQ23
guid: e4d8a5d8-5958-4481-83a7-3e124ad605cf
---

`kaal-tests verify standard <dir>` judges whether the Test Cases found under `<dir>` conform to the Test Case standard (REQ13): a Case that runs another Case or reads its output, a Case id that is not `TC<n>`, a Case without `verifies`, a `verifies` guid that resolves to nothing in the package, and a Case not beside every target it verifies. It prints one `kaal-shares/result@1` result of kind deterministic: PASS (exit 0) when every Case conforms, FAIL (exit 1) naming each violating file and rule, UNKNOWN (exit 2, never PASS) when there is no Case to judge or the directory cannot be read, and ERROR (exit 3) for a wrong invocation. It judges Cases against TESTS' own standard and nothing else: it does not judge the objects the Cases verify, and what a result means for a Change, Release or product is the consumer's. `standard` is reserved: it is never read as a guid or a directory.
