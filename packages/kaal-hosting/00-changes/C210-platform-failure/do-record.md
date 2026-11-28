# C210 DO record

The DO on the merged PLAN (#3081) and its amendment (#3091): `scripts/github/platform-failure.ts` (the type and `classifyPlatformFailure`), the optional `failure` of `AppAdapterError`, the failure on `READ_FAILED`, `CHECK_FAILED`, `REVIEW_FAILED` and `APP_TOKEN_FAILED` (the reads now keep GitHub's status and headers), the export, the drafts `platform-failure.red.mjs` delivered as T360 to T365 in `04-test/package-check/platform-failure.test.mjs`, the ids in `04-test/package-check/testing.md`, the element texts (F115, A52), and the README and operations entries.

- The drafts were red on `main` (no `classifyPlatformFailure`, no `failure`) and green on this implementation before the PLAN and its amendment were approved; the DO is that implementation placed on the collector. No Case changed: the delivered file differs from the drafts only in its header comment and the import paths of the fixtures.
- The first DO (#3089) left the minting calls out because no Case covered them; the CPO held it, since a missing Case does not reduce scope. The amendment added T364 and T365, and this DO delivers them.
- Mutants of the implementation were killed by the Cases: 429 read as a refusal, the exhausted budget not required, the bucket not compared, a budget without a bucket accepted, a claim corroborated by any status, no credential or address taken out of a message or of the caller's `asked` and `place`, a bucket or a reset time not screened, a status outside 100 to 599 kept, and the token failure not attached.

Not done: no counter, no budget, no retry; no consumer adopts the function (Controls C179, Release C200 and the workflow-token reads are theirs); no WIRE, no publication.
