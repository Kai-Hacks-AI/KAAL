---
id: REQ19
guid: 9668c9e6-ebe6-480c-a292-bf329d180d82
---

# REQ19 - The registry lists the capabilities installed in .kaal

`kaal list --json` derives the registry from what is installed under `.kaal/` and reports the capabilities installed there: the package name, its version and its content digest as the package delivered them (PACKAGES owns identity; BOOTS never derives or alters either). A capability counts only when it is installed in `.kaal/`: a package that is only in `node_modules` is not registered. The registry is derived, never declared: BOOTS keeps no separate list of capabilities and no status, and what it reports is read from `.kaal/` each time, so removing a capability from `.kaal/` removes it from the registry. An empty registry is a PASS with an empty list. The registry holds Capabilities only; Agents, Skills, Exchanges and further registries are later.
