---
id: GAP2
guid: 8c91eb83-9877-40b8-8b99-b1da72d98c56
---

# GAP2 - the configuration of record does not state the publisher, and nothing places the comparison before staging

**Current (main):** `publishing.json` states only `github.repository`. The workflow file, the ref and the provider are known only as facts of the workflow (the guard's literal `refs/heads/main`) and of npmjs's trusted-publisher setting, which npmjs offers no read of.

**Target:**
- `publishing.json` states the publisher of record as `github.provider` (`github-actions`, the canonical name PACKAGES knows, with no alias), `github.repository`, `github.workflow` (`kaal-publishing.yml`) and `github.ref` (`refs/heads/main`, the ref the guard requires).
- The comparison of GAP1 is a step of prepare publishing:
  - it runs after the guard and before the PACKAGES install, the release tag, the preflight and Pick;
  - it runs in stage mode and does not continue on error;
  - stage publishing needs prepare publishing, and no dispatch input passes it.
- It calls no PACKAGES tool and holds no provider table, so no PACKAGES logic is duplicated.

A declaration only: no status and no Test Case pointer.
