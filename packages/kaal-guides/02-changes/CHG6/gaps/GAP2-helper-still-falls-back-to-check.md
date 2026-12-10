---
id: GAP2
guid: 289e0ad4-df59-45fa-b2c5-487a1781aad8
targets: [2fcb22bd-fdcc-4a6c-871e-438fc318a4d5]
---

# GAP2 - the conformance helper still falls back to `check`

**Current:** `conformance()` asks `verify result` first and, when that gives no verdict, writes the result to a file and asks the older `check <file> --exit <code>` (CHG10, expand-and-contract). The bundled SHARES now knows `verify result`, so the fallback and its file handling are dead weight and would hide a SHARES that has lost the verb.

**Target:** the helper asks `verify result --exit <code>` with the last stdout line on standard input and nothing else. Against a SHARES that knows only `check` it gives no verdict, never PASS, and `check` is never asked.
