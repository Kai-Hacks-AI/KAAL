---
id: B1
guid: d85042cb-8ceb-4ceb-820b-05976d49386c
case: 32887ca1-d73c-4fb4-91d2-f92be65c3973
---

# B1 - build to dist

**Need:** A repeatable build of the shipped content into `dist`, from `13-source`.

**Why:** The conformance Cases ship and run from `node_modules`, where Node does not strip types, so what ships must be compiled `.js` derived from source.

**Met when:** The same commit builds `dist` with the same content digest, `dist` holds only compiled `.js` (no `.ts`), and it runs on Node >=24.

**Blocks:** G2

A need, not a solution. kaal-changes does not own it and names no owner; the agents of the capability that does place it.
