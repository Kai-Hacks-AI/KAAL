---
id: GAP3
guid: 2c210896-fe79-4478-be5f-e46ae7b12f4e
targets: [28ea262f-01bd-4ca7-9c1c-fc7f9085aad9]
---

# GAP3 - Declarations are optional

**Current:** `declarations` defaults to a folder HOSTS ships.

**Target:** `declarations` is required; without it the call throws `HostsError` with `code: 'DECLARATIONS_REQUIRED'`.

A declaration only: no status and no Case pointer.
