---
id: GAP1
guid: 6bac2245-6299-477a-a85a-50c2e9a601a1
targets: [6d63413c-76dd-483a-9675-086daeadad8d]
---

# GAP1 - Declare a KAAL package and list the declared ones

**Current:** A package cannot declare that it is a KAAL package, and a consumer has no PACKAGES way to find the KAAL packages in a folder.

**Target:** The manifest key `kaal`, an object, is the declaration. `list <dir>` reports the declared packages directly under `<dir>` through the common result, with no other folder listed, and distinguishes a malformed declaration (FAIL) and an unreadable manifest (UNKNOWN) from a plain listing. It reads only.

A declaration only: no status and no Case pointer.
