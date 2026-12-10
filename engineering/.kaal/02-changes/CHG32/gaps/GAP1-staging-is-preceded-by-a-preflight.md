---
id: GAP1
guid: f63de767-b04b-4d61-abaa-2b6ad562d4a1
---

# GAP1 - nothing establishes the registry and publisher facts before staging

**Current (main):** the guard checks the dispatch and the authorization only; the registry and the trusted publisher are never looked at before staging.

**Target:** a preflight states each fact with its own outcome and blocks staging on anything but PASS.

A declaration only: no status and no Case pointer.
