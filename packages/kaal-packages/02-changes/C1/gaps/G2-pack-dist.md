---
id: C1-G2
guid: d3c41cc6-dd17-4dbf-b3d7-52980d75ba46
---

# G2 - Pack consumes dist

**Current:** Pack reads the receipt and sibling `content/`. It already checks archive paths and bytes.

**Target:** Pack consumes the verified `dist/` from Pick.

**RED case:** [T2](../../../11-requirements/test-cases/T2-pack-dist.md).

**Trial needs:** B1.
