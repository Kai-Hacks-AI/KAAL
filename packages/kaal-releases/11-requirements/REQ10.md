---
id: REQ10
guid: cda181a3-a6d0-4dec-b0ec-d4979c6032f5
---

`kaal-releases check <role> --root <package> --release <guid>` gives the verdict of one Release Case from its explicit evidence, independently of the others, under the common KAAL command contract of SHARES (PASS 0 for GREEN, FAIL 1 for RED, UNKNOWN 2, ERROR 3). It reads files only: no Git, registry, CHANGES or TESTS.

- `check tag --tags <file>`: the tag list is `{ complete, tags: [{ name, commit, onMain, releases: [{ guid, version }] }] }`. GREEN when `<package name>@<release version>` is in it with its commit identity, on main, and the tagged commit holds a Release object with this guid and version. RED when the list is complete and lacks the tag, or `onMain` is false, or its commit lacks that Release object. UNKNOWN when the list is missing or incomplete, or the tag carries no (valid) `commit`, no `onMain`, or no `releases`.
- `check referenced`: GREEN when at least one Change references the release guid (frontmatter `kind: change`, `release` equal to the guid, wherever it sits; the `REL<n>` text is no reference). RED when none does and discovery was complete; UNKNOWN when discovery was incomplete.
- `check outstanding --report <file>`: a Change is done when the Cases that verify it succeed in the supplied Observer report (a result counts only when that Case's execution `succeeded`). GREEN when every referencing Change is done (none: vacuously). RED when one has a failed Case. UNKNOWN when the report is missing, or a referencing Change has no verifying Case or no result.

An unknown role, a missing flag or a flag of another role is ERROR.

**Verified by:** TC24.
