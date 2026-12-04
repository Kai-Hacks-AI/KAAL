---
id: G4
guid: 40eb35e9-3de2-4453-a437-0a831dfb38a5
targets: [b8019df1-a6e0-4d85-880d-fd44b7d5710c]
---

# G4 - the reference states nothing about gaps and blocks

**Current:** There is no planning reference. An agent given only the container reference places a gap without `targets` and a block without Need or From (eval baseline, 4 Dec), exactly like an unguided agent.

**Target:** `references/plan.md` lists in its frontmatter `gap: [targets]` and `block: [Need, From]`, in a short form like the container reference.

A declaration only: no status and no Case pointer. It is open while a target Case for its targets is RED, plus any change Case that verifies it.
