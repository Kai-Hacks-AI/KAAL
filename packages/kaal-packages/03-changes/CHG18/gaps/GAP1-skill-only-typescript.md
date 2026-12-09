---
id: GAP1
guid: d3d5a697-a670-4377-84f4-5bb74f58606c
targets: [0bbfcced-dab4-48ba-b9d8-c05399bc64c7]
---

# GAP1 - A declared build can carry a Skill that holds all the TypeScript

**Current:** A package whose TypeScript lives only in its declared Skill folder cannot be picked: the project compile finds no input and the build fails without a receipt.

**Target:** Pick succeeds, with the compiler pin and every refusal unchanged. The Skill's TypeScript compiles beside the Skill's other files into `skills/<name>/`, the receipt and Pack carry it, and the installed package runs through a `bin` that points into the Skill's `scripts/`.

A declaration only: no status and no Case pointer.
