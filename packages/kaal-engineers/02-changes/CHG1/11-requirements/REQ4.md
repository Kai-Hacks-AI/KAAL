---
id: REQ4
guid: 9db4e00d-8223-4040-a906-23aeef432ac9
---

`kaal-engineers wire SOURCE TARGET` installs the workflow source at the target byte-identical, then checks that the live copy equals the source, and returns a SHARES result: `PASS` when the target equals the source afterwards, `FAIL` when it differs afterwards, `UNKNOWN` when the source is missing or unreadable, `ERROR` (3) on wrong usage. With `--check` it only compares and writes nothing, so a consumer can detect drift of the live copy. It never commits, pushes or opens a pull request: that stays with the consumer.

**Verified by:** In a temporary directory: wire installs and compares equal (PASS); `--check` on an edited target (FAIL, target untouched); `--check` on an equal target (PASS); missing source (UNKNOWN); no argument (exit 3); the command leaves no Git state behind. (`test-cases/REQ4-wire.test.ts`).
