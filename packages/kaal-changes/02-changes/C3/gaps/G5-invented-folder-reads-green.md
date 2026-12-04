---
id: G5
guid: 39b00946-82d8-48f4-bfbb-0cf625ad9f49
targets: [d8fe892a-9848-4e4b-91f5-649224b7c6a6]
---

# G5 - an invented Change folder reads GREEN

**Current (main):** K1 to K3 skip any folder outside the known set, and a package holding no Change passes. A `12-changes/` folder (a bare agent) or a `00-changes/` folder (HOSTS) is GREEN.

**Target:** a numbered folder outside the layout that holds files is flagged, and a package without a Change is UNKNOWN.

**Blocked by:** nothing
