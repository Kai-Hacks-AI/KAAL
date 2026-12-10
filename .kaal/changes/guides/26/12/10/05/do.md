# DO - GUIDES CHG9 amendment 2: eval ids are unique and digests are digests

The DO is on the CHG9 PLAN amendment 2 [#4739](https://github.com/Kai-Hacks-AI/KAAL/pull/4739) (CPO-approved), made after the Owner's review of the promotion #4737 found two false PASSes of `verify eval`. It is structural: no agent eval is rerun, and nothing is published, wired or authorised.

## What changed

- **Ids.** Task ids and arm ids must be non-empty and unique: a blank id is `ID_INVALID`, a repeated id `ID_DUPLICATE`, both FAIL. The Owner's repro (two prompts sharing an id, one cell per arm, a benchmark counting it twice) is now FAIL; it was `PASS` with no diagnostic.
- **Digests.** A digest is an algorithm (`sha256`, `sha384`, `sha512`) and an encoded value of that algorithm's exact length, hex (`sha256:<64 hex>`) or SRI base64 (`sha512-<86 chars>==`). The format is checked before any comparison: in the definition (`kaal.digests`) and in a run's observed digests. A value that is not a digest, such as `MATCH`, is `DIGEST_INVALID`, FAIL, even when the pinned and the observed fields agree, and is reported as malformed, never as a mismatch. A real observed digest that differs from a real pinned one is still `RUN_DIGEST`.
- **Fixtures.** The eval fixtures used the placeholder `sha256:aaa` and `sha256:bbb`; they now hold real-form digests. TC41 and TC43 expected `RUN_DIGEST` for `MATCH` in both fields; they now expect `DIGEST_INVALID`.
- **Test Cases.** TC61 and TC62 (the gap Test Cases) are GREEN. Their checks are also in the permanent TC43 (four new tests), so they stay after the Change closes. The gap files leave with the ACT.
- REQ10's text was updated in the PLAN amendment; nothing else changed.

## Verified

`test:source` 45 of 45 and `test:changes` 53 pass, 0 fail, 1 todo (TC16), on this tree. After removing `dist`, the first `test:source` run failed once on TC12's symlink Test Case and passed on two re-runs. This is the second sighting of a failure right after `dist` is rebuilt (the first was on CHG13); the likely cause is parallel Test Case files building `dist` at the same time. It is recorded, not yet established.

## Correction after CPO review

SRI digests were checked by encoded string length only, so `sha512-` plus 88 `A` characters (66 decoded bytes) passed. `isDigest()` now decodes the base64 and requires the algorithm's exact byte length (32, 48, 64) and the canonical padded encoding (re-encoding gives the same text). New permanent test in TC43: right character length with wrong decoded length, and non-canonical trailing bits, are `DIGEST_INVALID`. `test:source` 46/46, `test:changes` 53 pass, 0 fail, 1 todo.
