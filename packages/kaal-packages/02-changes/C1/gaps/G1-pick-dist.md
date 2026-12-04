# G1 - Pick produces dist

**Current:** Pick writes the selected files into temporary `content/`.

**Target:** Pick materializes the declared release files from source directly into a clean `dist/`.

**RED case:** [T1](../../../11-requirements/test-cases/T1-repeatable-pick.md). The collector's temporary handoff does not satisfy this case.

**Trial needs:** B1.
