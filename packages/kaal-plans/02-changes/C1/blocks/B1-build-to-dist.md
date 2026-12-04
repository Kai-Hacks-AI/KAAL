---
id: B1
guid: 21c3b91d-3219-4dd5-9266-d8a96fa2dd4e
case: 58cdda1f-7545-4c73-b551-f90919270192
---

# B1 - build to dist

**Need:** A repeatable build of the shipped content into `dist`, from `13-source`.

**Why:** The conformance Cases ship and run from `node_modules`, where Node does not strip types, so what ships must be compiled `.js` derived from source, not assembled by hand.

**Met when:** The same commit builds `dist` with the same content digest, `dist` holds only compiled `.js` (no `.ts`), and it runs on Node >=24.

**Blocks:** G2

A need, not a solution. kaal-plans does not own it and names no owner; the agents of the capability that does place it.
