---
id: GAP1
guid: 5256988d-6c75-4b3e-bf7e-942998f55c06
targets: [36bc0733-c9cd-4666-8c75-a70ea86e5377]
---

# GAP1 - HOSTS has no portable way to cut a text path or list files

**Current:** A path given as text can only be cut by the caller, on one separator; there is no function for the relative path, the final file name or a file listing.

**Target:** `relativePath`, `fileName` and `listFiles` give identical results for `/` and `\` and on every host.

A declaration only: no status and no Test Case pointer.
