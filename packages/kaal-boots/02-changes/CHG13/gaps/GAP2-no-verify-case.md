---
id: GAP2
guid: 319ef7e7-a3bc-4d7c-ad3c-1c50b3bc6957
targets: [65da4b9f-cb08-4641-8b14-eac540c396d6]
---

# GAP2 - There is no standard check of a CASE declaration

**Current:** `install` refuses a declaration it cannot deploy, but only while installing. No read-only command judges a declaration, so a package cannot be checked against the CASE standard without changing a workspace.

**Target:** `kaal verify case [<directory>]` exists and answers as REQ17 says.

A declaration only: no status and no Case pointer.
