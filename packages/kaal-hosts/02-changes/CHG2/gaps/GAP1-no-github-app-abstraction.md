---
id: GAP1
guid: 12e6534f-6308-442f-9970-8cc63f43adf7
targets: [28ea262f-01bd-4ca7-9c1c-fc7f9085aad9]
---

# GAP1 - HOSTS has no GitHub App abstraction

**Current (main):** HOSTS declares no GitHub App and has no command for one. The earlier attempts live in the legacy `kaal-hosting` (adapter) and in Core and Controls (App and actor code), each in its own words.

**Target:** `kaal-hosts github-app check <app>` verifies a declared App as REQ2 states.

A declaration only: no status and no Case pointer.
