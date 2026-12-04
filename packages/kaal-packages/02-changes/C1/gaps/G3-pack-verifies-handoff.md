# G3 - Pack rejects a missing or changed handoff

**Current:** Pack checks the existing temporary selection for discrepancies.

**Target:** Preserve that check at the `dist/` interface.

**RED case T3:** Remove the Pick receipt in one run and change a selected file in `dist/` in another. Each run must exit non-zero, identify the missing or changed input, and leave the output directory without a new tarball.
