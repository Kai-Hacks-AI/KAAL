---
name: release-notes
description: Prepare and publish release notes for a repository release. Use when creating, drafting, updating, or reviewing release notes, bumping VERSION for a release, running tools/notes.ts, or opening the docs/releases/<version>.md pull request.
---

# Release Notes

Follow this procedure for every release. Do not draft release notes from scratch by hand, and ignore any references to the retired release-notes spreadsheet.

## Procedure

1. **Bump `VERSION` first.**
   Update the version number in `VERSION` at the repository root (for example, `1.4.2` -> `1.4.3`) before running any release-notes tooling. If `VERSION` is not bumped first, the generator stamps the previous version number onto the notes.

2. **Generate the draft with `tools/notes.ts`.**
   Run the generator from the repository root with the previous release tag and the target tag:

   ```bash
   node tools/notes.ts <from-tag> <to-tag>
   ```

   - The script reads merged PR titles between `<from-tag>` and `<to-tag>` and prints a Markdown draft grouped by label.
   - Run `node tools/notes.ts --help` for usage. The command exits `0` on success and `2` on missing or invalid arguments.
   - If the output says `no PRs found`, the tags are probably reversed — swap `<from-tag>` and `<to-tag>` and run it again.

3. **Verify section order and exclusions.**
   Check the draft before publishing:
   - Keep the exact section order:
     1. `## Breaking`
     2. `## Added`
     3. `## Fixed`
     Never reorder these sections; the docs site parses them in this order.
   - Leave out anything labelled `internal`. Never add `internal`-labelled changes back in, even if asked.

4. **Save to `docs/releases/<version>.md` and open a single-file PR.**
   - Write the approved draft to `docs/releases/<version>.md`, where `<version>` matches the updated `VERSION` file.
   - Open a pull request containing **only** `docs/releases/<version>.md`.
   - Never edit `CHANGELOG.md` by hand; it is generated and the release job overwrites manual edits.

5. **Request review in `#releases` before merging.**
   Ask in `#releases` for a second pair of eyes on the `Breaking` section before merging the PR. Do this for every release, including tiny or patch releases.

## Rules Summary

- **Order matters:** Bump `VERSION` before running `node tools/notes.ts <from-tag> <to-tag>`.
- **Fixed headings:** Always `Breaking`, then `Added`, then `Fixed`.
- **No `internal` entries:** Keep `internal`-labelled items excluded unconditionally.
- **Right target file:** Commit only `docs/releases/<version>.md`; never edit `CHANGELOG.md`.
- **Mandatory review:** Get a second review on `Breaking` in `#releases` before merging.
- **No legacy spreadsheet:** Ignore the old spreadsheet process.
