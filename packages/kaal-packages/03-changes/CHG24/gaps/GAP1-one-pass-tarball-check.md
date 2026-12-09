---
id: GAP1
guid: 2f046cd2-02f7-45f7-a249-7f139a8d2f46
targets: [b30cb57f-81a1-46e7-b5ae-d84acac82bd5]
---

# GAP1 - A tarball is read once, not once per file

**Current:** Pack starts one `tar` process for each file of a tarball it verifies, so its cost grows with the square of the file count and one run takes about 47 s here.

**Target:** Pack starts the same small number of `tar` processes whatever the file count, still refuses a tarball whose file list or content differs from what Pick selected, and refuses a link entry.

A declaration only: no status and no Case pointer.
