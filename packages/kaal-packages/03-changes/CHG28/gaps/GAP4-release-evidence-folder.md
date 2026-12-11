---
id: GAP4
guid: 697953b9-185e-4cc3-9692-788e33951d5f
targets: [381463fe-edb9-4ce7-b383-802942ce2a7a]
---

# GAP4 - The package standard names where the evidence of a delivery lives

**Current:** The package standard says nothing about the evidence of a delivery, so each release would invent a place. RELEASES CHG2 gives a release its own folder.

**Target:** The package standard names the three evidence files of a delivery and where they sit: in the release's folder, `02-releases/<major>/<minor>/<patch>/[<prerelease>/]`, beside the `release.md` RELEASES keeps there. They are `authorization.json`, `receipt.json` (the Ship receipt) and `confirm.json` (Confirm's result), kept in the repository and not shipped: Pick finds a package whose selected content includes anything under `02-releases/` needs-fix and names the file.

Origin: Engineering CHG30 BLK1 (#4555). A declaration only: no status and no Case pointer.
