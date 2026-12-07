---
id: GAP1
guid: 66850c5b-ef67-4988-83e4-8889125b02e2
targets: [d36f1f12-f0f6-4986-9b7c-346b21b1983a]
---

# GAP1 - Build the declared output in place

**Current:** The declared build runs only inside Pick, into a stage that is removed. A consumer that needs the built output has no PACKAGES command for it.

**Target:** `build <package-dir>` emits the declared output into the package's declared output folder, replacing what was there, with the pinned compiler (or `--compiler`) and the same refusals as Pick: a link among the inputs, a path outside the package, a missing or wrong toolchain. A failed build or a refusal leaves no output and says why. A package with no declared build is a misuse. The result is a conforming common result.

A declaration only: no status and no Case pointer.
