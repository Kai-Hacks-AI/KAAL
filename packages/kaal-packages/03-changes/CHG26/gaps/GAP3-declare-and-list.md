---
id: GAP3
guid: c71e8f30-5a2d-49b4-b6e0-14f9d3a5c7e2
targets: [6d63413c-76dd-483a-9675-086daeadad8d]
---

# GAP3 - Declare a KAAL package and list the declared ones

**Current:** A package cannot declare that it is a KAAL package, and a consumer has no PACKAGES way to find them.

**Target:** The manifest key `kaal`, an object, is the declaration. `list <dir>` reports the declared packages directly under `<dir>` (name, version, folder, stable order, in `detail.packages`) through the common result. Malformed declaration is FAIL, unreadable manifest UNKNOWN, a folder without a manifest is skipped. Pick, Pack, Ship and Confirm tolerate the key. It only reads.
