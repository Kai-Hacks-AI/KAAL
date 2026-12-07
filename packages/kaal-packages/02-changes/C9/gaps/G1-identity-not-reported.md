---
id: GAP1
guid: 04fc2d5b-0a1e-4e3f-87ef-6be17e45916c
targets: [6fab70a4-294a-4565-9a57-c129985876f9]
---

# G1 - A package version identity is not reported

**Current:** The Pick receipt lists `version` and a `contentIntegrity` among other fields, but names no package identity, applies no fallback when a package has no version, and nothing carries an identity through Pack and installation. Consumers (BOOTS, GUIDES) would each have to derive their own.

**Target:** Pick reports one identity per package: the SemVer (package version, then relevant Git SemVer tag, then `0.0.0`) and a content digest of what ships. Equal content gives an equal identity, changed content a different digest, Pack carries the Pick's identity unchanged, and an installed package carries its identity in a documented, tool-free form that BOOTS reads without running PACKAGES.

A declaration only: no status and no Case pointer.
