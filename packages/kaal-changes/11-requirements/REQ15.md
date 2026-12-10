---
id: REQ15
guid: 87fb464c-b0e9-4bec-8393-e157366c4eb4
---

`release` in `change.md` is an opaque pointer to whatever release the consumer manages. CHANGES does not validate it, does not resolve it, never reads a release and imports no release capability: it carries the value as written, and a Change without one has `release: null` in the listing. The consumer fills it and composes it with its release capability, and may use a different one. A pointer is a relation the Change states, never a status of the Change or of the release.
