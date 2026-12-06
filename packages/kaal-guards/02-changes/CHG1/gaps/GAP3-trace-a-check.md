---
id: GAP3
guid: 9d6aea8f-ba33-4abf-9f22-08efca7e5c8a
targets: [ee36f970-67a9-4f4f-a142-85b0cdf8730d]
---

# GAP3 - trace a check

**Targets:** REQ3

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` enforces through its own configuration and cannot answer these questions from files.

**Target:** `kaal-guards trace <check>` lists every protection point that uses the check, found from the declarations without opening any workflow. The reverse links are derived each time and never stored. A check no declaration names is UNKNOWN in the contract's sense, not an empty pass.
