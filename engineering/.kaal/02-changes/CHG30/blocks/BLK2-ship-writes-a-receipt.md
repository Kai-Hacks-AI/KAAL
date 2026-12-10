---
id: BLK2
guid: 5f2b6cf1-8089-466c-b781-ccb8a899c779
---

# BLK2 - Ship writes the durable receipt

**Need:** `ship ... --receipt <file>` writes the immutable Ship receipt of PACKAGES (name, version, tarball, tarballIntegrity, identity, registry, distTag, authorization {digest, sourceRevision, firstPublication}, npm), once Ship has acted, and `confirm` reads it. Today Ship offers no such option, so the workflow cannot produce or preserve it.

**Role:** consumer (Engineering publishing workflow).
