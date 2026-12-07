---
id: NFR2
guid: 8dd1fbf1-386b-4e00-89f3-bb854d6dd7a1
---

Independent of the functional capabilities (TESTS, CONTROLS, REVIEWS, BOOTS and the others). It may depend on the suppliers HOSTS and SHARES only, which are consumer-agnostic; OS-specific execution, Git and GitHub are reached only through HOSTS, and GUARDS implements none of them.

**Verified by:** `package.json` names no `@kaihacksai` dependency other than HOSTS and SHARES, and the shipped source imports no `node:child_process`, reads no `process.platform` and runs no `git`.
