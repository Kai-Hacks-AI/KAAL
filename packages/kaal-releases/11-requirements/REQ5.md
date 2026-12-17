---
id: REQ5
guid: 0f65a503-e83f-4204-a51d-2c6194909879
---

`kaal-releases status --root <package> --report <file>` tells where each release of the package stands. A release's state is never declared: it is derived from the observed results of the Cases that verify the release (`verifies: [<release guid>]`, with a frontmatter `role` of `tag`, `referenced` or `outstanding`), read from a supplied Observer report (`kaal-tests/observer@1`, `cases` by Case guid, `complete`). The command runs no Case and needs no TESTS; a role with no Case or no result is UNKNOWN, a result counts only when the report shows that Case's execution `succeeded` (failed or not-run is UNKNOWN), and an incomplete report proves no RED.

| tag | referenced | outstanding | state |
| --- | --- | --- | --- |
| GREEN | any | RED | `closed`, finding `outstanding-work` |
| GREEN | any | UNKNOWN | `closed`, finding `work-evidence-missing` |
| GREEN | any | GREEN | `closed` (finding `work-evidence-missing` if `referenced` is UNKNOWN) |
| RED | RED | any | `not-started` |
| RED | GREEN | RED | `open` |
| RED | GREEN | GREEN | `ready` |
| RED | GREEN | UNKNOWN | `unknown` |
| RED | UNKNOWN | any | `unknown` |
| UNKNOWN | any | any | `unknown` |

A proven valid tag establishes `closed` even when the work results are missing or UNKNOWN: that is a finding, never an `unknown` state. Closure is permanent; nothing reopens or repairs it. Releases are found by frontmatter (`kind: release`, `guid`), never by path, and the guid is the reference: the `REL<n>` id is narrative and renumbering it changes nothing. The answer lists `detail.releases` (`id`, `guid`, `version`, `state`, `findings`, `cases`); PASS (0) when discovery was complete and every release has a state other than `unknown`, UNKNOWN (2) otherwise (incomplete discovery never answers PASS, though a proven closure still reads `closed`), ERROR (3) on misuse, under the common KAAL command contract of SHARES.

**Verified by:** TC23.
