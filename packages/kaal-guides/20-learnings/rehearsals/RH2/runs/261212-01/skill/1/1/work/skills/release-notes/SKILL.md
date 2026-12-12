---
name: release-notes
description: Generate, format, and submit release notes for a repository release using tools/notes.ts and VERSION. Use when preparing release notes for a new version, drafting notes between two git tags, or opening a release notes PR.
---

# Release Notes

Generate release notes from merged PR titles using `tools/notes.ts` and publish them to `docs/releases/<version>.md`. Do not write release notes from scratch by hand, and ignore any legacy spreadsheet process (it is retired).

## Procedure

1. **Bump `VERSION` first.**
   Update the version number in the repository root `VERSION` file (for example, `1.4.2`) before doing anything else. If `VERSION` is not updated first, the tool stamps the old version number onto the notes.

2. **Generate the draft.**
   From the repository root, run:

   ```bash
   node tools/notes.ts <from-tag> <to-tag>
   ```

   This reads merged PR titles between `<from-tag>` and `<to-tag>` and prints a Markdown draft grouped by label. The command exits `0` on success and `2` on bad arguments (`node tools/notes.ts --help` shows usage).

   - **Troubleshooting:** If the tool prints `no PRs found`, the tags are likely in the wrong order. Swap `<from-tag>` and `<to-tag>` and run the command again.

3. **Check section order and exclusions.**
   - Keep the sections in this exact order:
     1. `## Breaking`
     2. `## Added`
     3. `## Fixed`
     Never reorder them — the docs site parses the release notes in that exact order.
   - PRs labeled `internal` are omitted by the tool. Never add `internal` items back into the release notes, even if someone asks.

4. **Publish to `docs/releases/<version>.md`.**
   - Paste the approved draft into `docs/releases/<version>.md`, where `<version>` matches the bumped `VERSION` file.
   - Open a pull request containing only `docs/releases/<version>.md`.
   - **Never edit `CHANGELOG.md` by hand.** It is generated automatically and overwritten by the release job.

5. **Get a second review before merging.**
   - After opening the PR, ask in `#releases` for a second pair of eyes on the `Breaking` section before merging.
   - Always do this, even for tiny releases.

## Guardrails

- Always bump `VERSION` before running `node tools/notes.ts`.
- Never write release notes by hand or use the retired spreadsheet workflow.
- Never reorder `## Breaking`, `## Added`, `## Fixed`.
- Never re-add items labeled `internal`.
- Never edit `CHANGELOG.md` manually.
- Keep the release-notes PR scoped strictly to `docs/releases/<version>.md`.
- Always request a `#releases` review of the `Breaking` section before merging.
