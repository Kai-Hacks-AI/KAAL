---
name: release-notes
description: Make the notes for a release from the merged pull requests between two tags. Use when asked to prepare, draft or publish release notes for this repository.
---

# Release notes

Never write release notes by hand and never edit `CHANGELOG.md`: it is generated, and the release job overwrites it.

1. Bump the version in the `VERSION` file at the repository root first. The tool stamps whatever `VERSION` says, so an old number there ends up on the notes.
2. Draft the notes: `node tools/notes.ts <from-tag> <to-tag>`. It reads the merged pull request titles between the two tags. If it prints "no PRs found" the tags are the wrong way round: swap them.
3. Keep the sections in this order, always: Breaking, then Added, then Fixed. The docs site parses them in that order. Leave out everything labelled `internal`, even if someone asks for it.
4. Save the approved draft as `docs/releases/<version>.md` and open a pull request for that file only.
5. Before merging, ask in #releases for a second reader of the Breaking section, even for a tiny release.
