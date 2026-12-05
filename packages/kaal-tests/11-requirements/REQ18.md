---
id: REQ18
guid: 2296df8e-38aa-427c-ac33-483d8199985c
---

`kaal-tests verify <package-dir>`, with an existing directory as its argument, finds every Case of the package (a test file whose leading frontmatter declares `verifies`), verifies each Case exactly as `verify <guid>` does, and prints one versioned Observer report, `kaal-tests/observer@1`, with an outcome and an execution fact per Case guid and one `complete`. A package with no Cases gives an empty `cases` and `complete: false`, never a pass. A Case that is UNKNOWN or incomplete makes the report incomplete. A Case file without a `guid` is reported by its path as UNKNOWN and not-run. Two Case files with the same `guid` are refused and never silently overwrite one another: that guid is reported UNKNOWN and not-run, neither file is verified, and the report is incomplete. Negative evidence is not incomplete evidence: a package whose Cases are all executed gives a complete report even when a Case is RED, while an UNKNOWN or not-run Case makes it incomplete. The report holds no verdict and no new field, and the consumer composes and interprets it.
