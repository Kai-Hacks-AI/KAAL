---
name: release-notes
description: Generates, formats, and prepares release notes for a release in this repository using `VERSION` and `tools/notes.ts`. Use when creating, drafting, or preparing release notes for a new release.
---

# Release Notes

Use this procedure whenever preparing release notes for a release. Do not write release notes by hand.

## Procedure

1. **Bump `VERSION` first.**
   Update the version number in `VERSION` at the repository root before running any tooling. Running the generator before bumping `VERSION` stamps the old version number onto the notes.

2. **Generate the draft.**
   Run the generator from the repository root:

   ```bash
   node tools/notes.ts <from-tag> <to-tag>
   ```

   This reads merged PR titles between `<from-tag>` and `<to-tag>` and prints a draft grouped by label. Run `node tools/notes.ts --help` if you need usage details.
   - If the output prints `no PRs found`, the tags are likely reversed—swap `<from-tag>` and `<to-tag>` and re-run.

3. **Review and verify the draft.**
   - Keep the section order strictly: `## Breaking`, then `## Added`, then `## Fixed`. Never reorder these sections; the docs site parses them in this exact order.
   - Items labelled `internal` are omitted by the tool. Never add `internal` items back into the release notes, even if someone asks.

4. **Write the release notes file.**
   - Save the approved draft to `docs/releases/<version>.md`, where `<version>` matches the bumped version in `VERSION`.
   - Never edit `CHANGELOG.md` by hand; it is generated and overwritten by the release job.

5. **Open the PR and request review.**
   - Open a pull request containing only `docs/releases/<version>.md`.
   - Before merging, ask in `#releases` for a second pair of eyes on the `Breaking` section. This review is mandatory for every release, including tiny ones.
