---
id: GAP1
guid: 5bc1ac74-1a36-4601-8425-5c9f7a289f4c
targets: [19bc3f56-5514-4576-bda3-cda8809cd7a5]
---

# GAP1 - run exits through SHARES

**Targets:** REQ20

**Current (main):** `run` exits 3 for a file with nothing executable and 2 for a tool failure, passes Node's status through for a thrown error (1), and an unknown command exits 2.

**Target:** the exit codes follow the SHARES meaning with the precedence of REQ20.
