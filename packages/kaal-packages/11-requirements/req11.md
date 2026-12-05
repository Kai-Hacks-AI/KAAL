---
id: REQ11
guid: 6fab70a4-294a-4565-9a57-c129985876f9
---

# REQ11 - A package has one version identity

PACKAGES owns the version identity of a package it picks and packs. The identity is the package's SemVer together with a content digest of exactly what is selected to ship. Two picks of identical content report the same identity. Changed content reports a different digest under the same SemVer, so development states that share a SemVer are told apart. Pick records the identity in its receipt, Pack carries the identity of the Pick it packed unchanged, and a Pick that has no usable package version yields no successful receipt. Every element a package delivers (capabilities, agents, skills, exchanges) inherits this identity. An element has no version identity of its own.
