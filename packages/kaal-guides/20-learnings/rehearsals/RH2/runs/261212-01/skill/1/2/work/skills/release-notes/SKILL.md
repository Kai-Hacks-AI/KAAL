---
name: release-notes
description: Prepare and publish release notes for a repository release. Use when bumping VERSION for a release, generating a draft with tools/notes.ts, writing docs/releases/<version>.md, or opening a release notes PR.
---

# Release Notes

Generate release notes from merged PRs using `tools/notes.ts` and publish them under `docs/releases/<version>.md`. Do not write release notes by hand, and ignore any legacy spreadsheet process.

## Procedure

1. **Bump `VERSION` first.**
   Update the version number in the repository root `VERSION` file (plain semantic version, e.g. `1.4.2`) before running anything else. If you run the generator before bumping `VERSION`, it stamps the old version number onto the notes.

2. **Generate the draft with `tools/notes.ts`.**
   Run:

   ```bash
   node tools/notes.ts <from-tag> <to-tag>
   ```

   `<from-tag>` is the previous release tag and `<to-tag>` is the target release tag. The script reads merged PR titles between the two tags and prints a draft grouped by label. It exits `0` on success and `2` on invalid arguments (`node tools/notes.ts --help` prints usage).

3. **Check section order and exclusions.**
   - Keep the sections in this exact order:
     1. `## Breaking`
     2. `## Added`
     3. `## Fixed`
     Never reorder them; the docs site parses the file in this order.
   - Leave out anything labeled `internal`. The tool excludes `internal` PRs; do not add them back in, even if someone asks.

4. **Save the approved draft to `docs/releases/<version>.md`.**
   Paste the approved draft into `docs/releases/<version>.md`, where `<version>` matches the bumped value in `VERSION`.
   - Never edit `CHANGELOG.md` by hand; it is generated and overwritten by the release job.

5. **Open a PR for `docs/releases/<version>.md` only.**
   Submit a pull request containing only `docs/releases/<version>.md`.

6. **Get review in `#releases` before merging.**
   Ask in `#releases` for a second pair of eyes on the `## Breaking` section before merging. Do this for every release, including tiny ones.

## Rules

- Always bump `VERSION` before generating the draft.
- Always generate the draft with `node tools/notes.ts <from-tag> <to-tag>` instead of writing notes by hand.
- Always keep the section order: `Breaking`, `Added`, `Fixed`.
- Never include items labeled `internal`.
- Never edit `CHANGELOG.md`.
- Open the release notes PR for `docs/releases/<version>.md` only.
- Always request a second review of the `Breaking` section in `#releases` before merging.

## Troubleshooting

- **Output says `no PRs found`**: `<from-tag>` and `<to-tag>` are likely reversed. Swap the two tags and re-run `node tools/notes.ts <from-tag> <to-tag>`.
- **Exit code `2`**: Missing or invalid tag arguments. Run `node tools/notes.ts --help` to confirm the expected arguments.
