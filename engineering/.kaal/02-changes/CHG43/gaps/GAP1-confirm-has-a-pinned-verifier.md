---
id: GAP1
guid: e0967b24-c402-49ca-a184-e149dac83948
---

# GAP1 - Confirm has no verifier from its consumer

**Current (main):** Engineering calls Confirm on the command line with no verifier; authenticity is never established, so Confirm cannot PASS.

**Target:** Engineering composes Confirm with a verifier that is an exactly pinned, lockfile-installed dependency, failing closed.

**Amendment 1:** the verifier lives in Engineering's workflow scripts (`engineering/13-source/github/scripts/provenance/`, wired to `.github/scripts/provenance/`). Its dependencies are exactly `@sigstore/verify`, `@sigstore/bundle`, `@sigstore/protobuf-specs` and `@kaihacksai/kaal-foundation`, each pinned exactly and locked with integrity. Nothing that fetches a trust root at run time (`sigstore`, `@sigstore/tuf`, `tuf-js`) is installed. The Confirm job installs it once, with `npm ci --ignore-scripts`.

A declaration only: no status and no Test Case pointer.
