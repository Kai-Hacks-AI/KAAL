---
id: REQ11
guid: 6fab70a4-294a-4565-9a57-c129985876f9
---

# REQ11 - A package has one version identity

PACKAGES owns the version identity of a package it picks and packs. The identity is the package's SemVer together with a content digest of exactly what ships. The SemVer is resolved from the package version, then from the relevant Git SemVer tag when the package carries no version, then `0.0.0`. A released version agrees with its release tag. Equal content has an equal identity. Changed content has a different digest even under the same SemVer, so development states that share a SemVer are told apart, and the exact content that was evaluated stays retrievable by its identity. Pick records the identity, Pack carries it unchanged, and it survives installation: an installed package's identity is readable through a documented PACKAGES interface, so BOOTS preserves it without deriving its own. Every element a package delivers (capabilities, agents, skills, exchanges) inherits the package's identity and has none of its own.

Three identities stay apart. The package content identity is this one. The tarball integrity identifies the packed bytes and is not the package identity. The identity of an evaluated Skill belongs to GUIDES, which records its own digest beside this identity and does not replace it.
