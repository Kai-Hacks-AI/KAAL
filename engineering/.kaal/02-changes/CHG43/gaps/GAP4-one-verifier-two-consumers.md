---
id: GAP4
guid: fa2b66f2-79c6-43f2-82aa-d5db8ed8ff52
---

# GAP4 - The two consumers of provenance have no verifier

**Current (main):**
- PACKAGES' Confirm runs from the command line, which takes no verifier.
- CHG62's relation step calls HOSTS `observeProvenance` without one.

**Target:** one verifier serves both consumers.
- **Confirm.** The PACKAGES library entry `confirm(receipt, args, { verifier })` receives Engineering's verifier through `confirm-with-verifier.mjs`. That entry is reached as `packages-tool.sh confirm-with-verifier` (CHG29), with the result and exit code of the command-line Confirm.
- **The relation step.** It hands the same module to `observeProvenance`.

No other production file of the repository imports a Sigstore library.

A declaration only: no status and no Test Case pointer.
