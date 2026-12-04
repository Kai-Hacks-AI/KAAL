---
id: C4-G1
guid: 0bc9195c-c6b3-4cdd-8f67-786c7feefa57
targets: [6ef75799-2098-4c39-8576-57a237286e62, 9011d41c-5e54-441a-b9e1-373efdb0f5ac, ec4004a0-586c-4cbe-bfc8-65e8863e0e96]
---

# G1 - Targets carry an identity

**Current:** The C1 gaps and blocks and the C2 gap carry no `id` or `guid`, and REQ4 and REQ5 are table rows without a file.

**Target:** Every requirement, gap and block carries an `id` and a `guid`, so a Case can declare it in `verifies`.

A declaration only: no status and no Case pointer.
