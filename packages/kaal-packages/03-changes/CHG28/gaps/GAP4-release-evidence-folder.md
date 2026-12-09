---
id: GAP4
guid: 697953b9-185e-4cc3-9692-788e33951d5f
targets: [381463fe-edb9-4ce7-b383-802942ce2a7a]
---

# GAP4 - The package layout names where the evidence of a release lives

**Current:** The package layout and the package standard say nothing about the evidence of a release, so each release would invent a place.

**Target:** The layout names `14-operations/releases/<version>/` for one release: `authorization.json`, `receipt.json` (the Ship receipt) and `confirm.json` (Confirm's result). It is kept in the repository and not shipped: Pick finds a package whose selected content includes anything under `14-operations/releases/` needs-fix and names the file. The package standard states both.

Origin: Engineering CHG30 BLK1 (#4555). A declaration only: no status and no Case pointer.
