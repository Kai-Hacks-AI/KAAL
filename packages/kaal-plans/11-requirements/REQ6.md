---
id: REQ6
guid: b8019df1-a6e0-4d85-880d-fd44b7d5710c
---

The planning reference states, as data in its frontmatter, what a gap and a block state: `gap: [targets]` and `block: [Need, From]`, in a short list an agent reads before writing. A Case may point at several targets but stays in one context (REQ9). The change Case of a gap lives in the Change. The reference says a block carries no Case pointer: a Case verifies the block by guid. The checks read the same lists, so the reference and the checks cannot drift apart.

**Verified by:** P6 on a package without the lists, and on one whose lists lack `targets`, `Need` or `From`.
