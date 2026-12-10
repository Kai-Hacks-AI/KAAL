---
id: BLK2
guid: b4d6126a-f384-45bb-bc27-4d9f8ce9c7dc
---

# BLK2 - the declared publisher corresponds to the registry's publisher identity

**Need:** a comparison of the trusted publisher the authorization declares (descriptive: provider, repository, workflow) with what npmjs states ({id, oidcConfigId}), by correspondence. Today PACKAGES compares by equality, so the rc.1 authorization can never match.

**Role:** consumer (Engineering workflow). Supplier: PACKAGES. Which side changes is pending the Owner; the CPO recommends keeping the authorization descriptive.
