---
id: REQ1
guid: 52567808-801d-403c-b806-ee56e1a1d56e
---

A Defect is one Markdown record whose frontmatter carries `id` (`BUG<n>`, n a positive integer), `guid` (UUID) and `declares`, a list of repository-relative paths, and `side`, set at triage: `content` (what is moved, the solution) or `machinery` (what is moving). A record without a recognised side is non-conforming, so a consumer that cannot read the side has UNKNOWN, never PASS. The record states Source, Current, Target and Declared elements in prose and carries no status, no owner, no solution and no `verifiedBy`. The library reads a record with `readDefect(text)`, which returns the id, guid and declared paths, or `undefined` for anything that is not a conforming record (never a guess).

**Verified by:** reading conforming and non-conforming records through the built library entry (`test-cases/REQ1.test.ts`).
