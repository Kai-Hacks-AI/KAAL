---
id: GAP2
guid: 6faf1157-4f03-4a89-89ac-d3f6fbe69b3b
---

# GAP2 - Confirm cannot tell a first publication from a wrong latest

**Current (main):** Confirm checks version, integrity and the named dist-tag only.

**Target:** a first publication, declared in the authorization, is accepted with `latest` and the named dist-tag on the release and `0.0.0-stage` beside it; the same registry state without the declaration, or with other versions, is FAIL.

A declaration only: no status and no Case pointer.
