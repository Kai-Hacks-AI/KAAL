---
id: GAP5
guid: 8996200e-24f2-44e8-96f3-e85faab281e9
targets: [ea8f0edf-fc73-4388-96b1-048ac0ef5f03]
---

# GAP5 - the validator is not a declared, pinned tool of GUIDES

**Current:** the upstream validator (`agentskills`) is described as an external prerequisite. The GUIDES manifest does not name it, so no one can tell from the package which version GUIDES expects, and a workflow has no declaration to install it from.

**Target:** the manifest declares the validator and its exact version as a tool of GUIDES, not as a runtime or development dependency (nothing is bundled and nothing is imported). A workflow installs exactly that version, in one step before it verifies anything, and a verification states the version it used. The Cases that need the validator run when it is installed, and none stays todo. If the validator cannot be installed, that step fails and what depends on it reads UNKNOWN, never PASS. Locally the same holds: without the validator `kaal-guides verify self` reports UNKNOWN with "validator not installed" (CHG8's `verify self`).
