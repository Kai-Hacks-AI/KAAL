---
id: G5
guid: cbc30f9f-4302-43b8-8b60-0163aa24c3df
targets: [e64485ba-72a8-4268-a1fb-278ca587e105]
---

# G5 - P3 misses a status in the block frontmatter

**Current:** P3 reads only the bold body labels. A block carrying `status: not-started` in its frontmatter passes, which REQ3 forbids.

**Target:** P3 also rejects `status` in the frontmatter of a block.

A declaration only: no status and no Case pointer. It is open while a target Case for its targets is RED, plus any change Case that verifies it.
