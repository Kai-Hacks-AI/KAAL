---
id: REQ14
guid: 2f13f04f-ee92-4aec-b42c-36b66bba4f7f
---

The package carries an `AGENTS.md` at its root that the tarball ships unchanged (it is listed in `files`) as a sibling of `skills/`. It points an agent to the Skill by the path of the delivered package, `skills/<name>/SKILL.md`, where `<name>` is the Skill the build declares; that path maps through the declaration (`skills/<name>/` is the built copy of the declared source folder) to a `SKILL.md` that exists in the source. The repository holds no `skills/` folder, so the link resolves in the delivered package, not in the repository; the mapping is what a Case can read. It restates neither the planning reference nor the command contract.

**Verified by:** a Case that reads the file, the manifest and the declared Skill source. That the assembled package holds the file at that path is PACKAGES' to observe, not PLANS' to claim.
