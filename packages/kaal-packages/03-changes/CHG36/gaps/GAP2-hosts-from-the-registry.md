---
id: GAP2
guid: eb2fe26f-4f94-47f7-9134-ad456c53db27
targets: [8addd562-64c4-4fe8-9a9c-bd57f50478a8]
---

# GAP2 - HOSTS is vendored and bundled

**Current:** `@kaihacksai/kaal-hosts@0.0.1-rc.2` is bundled from `vendor/kaihacksai-kaal-hosts-0.0.1-rc.2.tgz` by digest, and npmjs does not carry rc.2.

**Target:** [REQ35](../../../11-requirements/req35.md). After HOSTS publishes the version PACKAGES declares (BLK1), the lock resolves HOSTS from the registry and nothing is vendored or bundled. The Owner decision (2026-12-14): no bundle; HOSTS rc.2 precedes PACKAGES rc.0.
