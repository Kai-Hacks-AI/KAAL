---
id: GAP2
guid: 386dca60-3365-4ebd-aac7-ce7ec9fef3f6
---

# GAP2 - A failed dependency installation still produces a verdict for the package

**Current (main):** When installing a package's dependencies fails, the workflow still runs `kaal-tests verify` on it. The report then holds RED or UNKNOWN Cases that the runner caused, which reads as product evidence.

**Target:** A package whose dependency installation failed has no verdict: it stays UNKNOWN, named as an installation failure. The reports of the other packages are kept and judged as before.

A declaration only: no status and no Case pointer.
