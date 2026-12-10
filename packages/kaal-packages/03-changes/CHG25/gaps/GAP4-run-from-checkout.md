---
id: GAP4
guid: e3f9a45f-4d13-4007-aaf2-6a9992c91f26
targets: [f739a15e-eb2b-469f-a4df-533a93815111]
---

# GAP4 - the verbs run from a checkout, and the tool tarball is made without a seed

**Current:** The verbs run from the checkout as `.mjs` files, and the tool tarball Pack requires is `npm pack` of the package root. After the move the root holds no built Skill, so that no longer works, and nothing says how else to make it.

**Target:** `14-operations/run-from-checkout.md` states, for a consumer such as a workflow: with Node 24 and nothing installed, every verb (`pick`, `pack`, `ship`, `confirm`) runs from `13-source/skills/kaal-packages/scripts/kaal-packages.ts`; the tool tarball is made by Pick from that source and `npm pack` of the Pick output (`dist`), with no seed tarball; and Pack accepts that tarball through `--tool-tarball`. The procedure it states is the one TC58 exercises.

Origin: Engineering CHG29 BLK1 (#4530), a need on PACKAGES. A declaration only: no status and no Case pointer.
