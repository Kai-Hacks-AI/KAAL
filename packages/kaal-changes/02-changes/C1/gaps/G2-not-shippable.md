---
id: G2
guid: 635b40e1-2aec-48f0-bea4-dd9c193d64fd
case: [32887ca1-d73c-4fb4-91d2-f92be65c3973]
---

# G2 - the conformance Cases cannot run from node_modules

**Serves:** NFR1

**Current (main):** There is no `dist`. The Cases are `.ts` in `11-requirements/test-cases`, which Node does not strip once installed under `node_modules`.

**Target:** The Cases and the fixture ship as compiled `.js` in `dist`, so a consumer's Observer runs them against its own package.

**RED Case:** the change-only [B1 Case](../blocks/B1-build-to-dist.test.ts).

**Blocked by:** B1
