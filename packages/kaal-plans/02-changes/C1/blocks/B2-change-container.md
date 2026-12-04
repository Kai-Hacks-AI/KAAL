---
id: B2
guid: 8d7bbe92-acec-4e69-b3fd-21dfa9ad345c
case: e0710d54-ad2a-4cec-870b-c181ce29104e
---

# B2 - change container and element identity

**Need:** A declared container for a Change: where its planning content (gaps, prerequisites, proposed verification) lives, how every element is identified and linked, and where Cases that test the target and Cases that only test the Change live.

**Why:** kaal-plans declares what planning content says, not where it lives. Its Cases (P1 to P3) must find gaps and prerequisites and follow links by a convention they do not own. Today the specimens (#3807, #3808, #3809) differ: gaps without a Case link, elements without a stable id and guid, target Cases inside the Change, change talk in the solution folders, Change content under `.kaal/`.

**Met when:** A reference that declares the Change container exists in the repository outside kaal-plans, marked `declares: [change-container, element-identity, case-placement]` in its frontmatter, and kaal-plans' Cases locate gaps and prerequisites through it instead of the interim assumption in their fixture.

**Blocks:** G1

A need, not a solution. kaal-plans does not own it and names no owner; the agents of the capability that does place it. Until it is met, P1 to P3 read an interim assumption stated in their fixture.
