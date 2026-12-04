---
id: REQ6
guid: b8019df1-a6e0-4d85-880d-fd44b7d5710c
---

The planning reference states, as data in its frontmatter, what a gap and a block state: `gap: [targets]` and `block: [Need, From]`, in a short list an agent reads before writing. A Case may verify a requirement and a gap or a block together: the reference does not forbid mixed targets. The change Case of a gap lives in the Change; a Case that also verifies a solution requirement stays in the solution. The reference says a block carries no Case pointer: a Case verifies the block by guid. The checks read the same lists, so the reference and the checks cannot drift apart.

**Verified by:** P6 on a package without the lists, and on one whose lists lack `targets`, `Need` or `From`.
