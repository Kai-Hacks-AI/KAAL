# G1 - Execute a declared build in Pick

**Current:** Pick qualifies existing npm-ready files. It reports a missing runtime executable when a source package still needs compilation.

**Target:** Pick runs the declared build with its own pinned, bundled compiler in a clean workspace, verifies and records its identity and exact version, and qualifies the emitted release files.

**RED Case:** [T8](../../../11-requirements/test-cases/T8-declared-typescript-build.test.mjs).
