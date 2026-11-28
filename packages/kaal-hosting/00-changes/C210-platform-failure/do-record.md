# C210 DO record

The DO on the merged PLAN (#3081): `scripts/github/platform-failure.ts` (the type and `classifyPlatformFailure`), the optional `failure` of `AppAdapterError`, the failure on `READ_FAILED`, `CHECK_FAILED` and `REVIEW_FAILED` (the reads now keep GitHub's status and headers), the export, the drafts `platform-failure.red.mjs` delivered as T360 to T363 in `04-test/package-check/platform-failure.test.mjs`, the ids in `04-test/package-check/testing.md`, the element texts (F115, A52), and the README and operations entries.

- The drafts were red on `main` (no `classifyPlatformFailure`, no `failure`) and green on this implementation before the PLAN was approved; the DO is that implementation placed on the collector. No Case changed: the delivered file differs from the drafts only in its header comment and the import path of the fixtures.
- Mutants of the implementation were killed by the Cases: 429 read as a refusal, the exhausted budget not required, the bucket not compared, a budget without a bucket accepted, a claim corroborated by any status, and the credential shapes not taken out.
- The PLAN named `APP_TOKEN_FAILED` among the errors that carry the failure, but none of its four Cases covers a token call, and a Case belongs to the PLAN. The DO therefore leaves `app-token.ts` as it is: its failures keep their codes, and the ACT lists the minting calls as the next piece of the standard, to be planned with a Case of their own.

Not done: no counter, no budget, no retry; no consumer adopts the function (Controls C179, Release C200 and the workflow-token reads are theirs); no WIRE, no publication.
