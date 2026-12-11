---
id: GAP1
guid: 97bfcf07-6186-4d6e-9b9a-99419e7bdb80
targets: [7858cfb1-3fe5-41fc-89d5-0d56f5a264e6]
---

# GAP1 - The package ships no TypeScript declarations

**Current:** The tarball holds compiled JavaScript only. `exports` names no `types`, and the build emits no `.d.ts`, so a TypeScript consumer needs its own shim.

**Target:** The build emits `.d.ts` for the public library, they ship in `dist`, and `exports` and `bin` resolve them (`types`).

A declaration only: no status and no Case pointer.
