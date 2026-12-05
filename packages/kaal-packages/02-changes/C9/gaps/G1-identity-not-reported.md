---
id: C9-G1
guid: 04fc2d5b-0a1e-4e3f-87ef-6be17e45916c
targets: [6fab70a4-294a-4565-9a57-c129985876f9]
---

# G1 - A package version identity is not reported

**Current:** The Pick receipt lists `version` and a `contentIntegrity` among other fields, but names no package identity. Nothing says which value together tells one development state from another, and consumers (BOOTS, GUIDES) would each have to derive it.

**Target:** Pick reports one identity per package: the SemVer and a content digest of what is selected to ship. Equal content gives an equal identity, changed content a different digest, and Pack carries the Pick's identity unchanged.

A declaration only: no status and no Case pointer.
