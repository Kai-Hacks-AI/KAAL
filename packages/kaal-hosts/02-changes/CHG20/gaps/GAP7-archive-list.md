---
id: GAP7
guid: 4e6dd40a-6823-45cb-baa9-6adf62603089
targets: [d262c431-1be3-46c9-bd0c-42335c11dd64]
---

# GAP7 - HOSTS cannot list a tarball safely

**Current:** Callers run `tar -tf` and parse its text.

**Target:** `listArchive(file)` lists a gzip tarball's entries with kind (file, folder, link, other) and size, and shows links without extracting. (AR1)

A declaration only: no status and no Case pointer.
