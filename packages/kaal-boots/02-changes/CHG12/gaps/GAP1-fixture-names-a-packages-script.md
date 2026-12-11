---
id: GAP1
guid: 88a16cec-44e1-4dab-a168-f9e4702855fb
targets: [c5a4808e-baf6-47ce-91ee-791f5d191749]
---

# GAP1 - A BOOTS fixture names a PACKAGES script

**Current:** the shared fixture that builds BOOTS through PACKAGES spells the installed path of PACKAGES' script (`skills/kaal-packages/scripts/kaal-packages.mjs`).

**Target:** the fixture reads the command's path from the `bin` entry `kaal-packages` of the installed PACKAGES manifest, and no BOOTS Case or fixture names a file inside PACKAGES' scripts. REQ1 stands for the requirement Cases, which all build BOOTS this way.

A declaration only: no status and no Case pointer.
