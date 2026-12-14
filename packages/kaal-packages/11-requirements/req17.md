---
id: REQ17
guid: 0e603435-9e31-4ee3-8be1-b9b3ab42c0cb
---

# REQ17 - A single-Skill package distributes its content inside the Skill

A package that delivers a single Skill distributes all its capability-specific content inside that Skill: its scripts, libraries, assets, references and other Skill content, whatever the source layout. Only essential package-level metadata and distribution files sit outside the Skill (the manifest, the README and licence files, the package-root `AGENTS.md` guidance, and the identity PACKAGES writes). A dependency the package bundles and the Skill imports travels inside the Skill too. A package is consumed through npm, installed with its dependencies; copying a Skill out of its package is not a supported consumption model. A package that delivers several Skills may keep genuinely shared resources outside the individual Skills where that is justified; the standard prescribes no shared folder layout or declaration mechanism for them. The standard governs what Pick assembles, what Pack packs and what reaches the consumer. It does not govern repository content that is not distributed, and `dist/` is only the place where the pack is prepared.
