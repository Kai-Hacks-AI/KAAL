---
name: release-notes
description: Prepare and submit release notes for a new release in this repository. Use when creating, updating, or reviewing release notes, bumping VERSION for release notes, running tools/notes.ts, or preparing docs/releases/<version>.md.
---

# Release Notes

Generate and publish release notes using the repository's tooling and review process. Never write release notes from scratch by hand.

## Procedure

1. **Bump `VERSION` first.**
   Update the `VERSION` file at the repository root (a single-line version string, e.g. `1.4.2`) to the new release version before doing anything else. If `VERSION` is not bumped first, the tool stamps the previous version number onto the notes.

2. **Generate the draft with `tools/notes.ts`.**
   Run:
   ```bash
   node tools/notes.ts <from-tag> <to-tag>
   ```
   The tool reads merged PR titles between `<from-tag>` (older tag) and `<to-tag>` (newer tag), groups them by label, and prints the draft. Run `node tools/notes.ts --help` for usage (`0` on success, `2` on bad arguments).

3. **Verify section order and exclusions.**
   - Keep the sections in this exact order:
     1. `## Breaking`
     2. `## Added`
     3. `## Fixed`
     Never reorder them; the docs site parses release notes in this exact order.
   - Ensure anything labeled `internal` remains excluded. Never add `internal` items back into the notes, even if someone asks.

4. **Save the approved draft and open a PR.**
   - Paste the approved draft into `docs/releases/<version>.md` (where `<version>` matches `VERSION`).
   - Open a pull request containing **only** `docs/releases/<version>.md`.
   - Never edit `CHANGELOG.md` by hand; it is generated and overwritten by the release job.

5. **Request review in `#releases` before merging.**
   Ask in `#releases` for a second pair of eyes on the `## Breaking` section before merging the PR. Always do this, even for tiny releases.

## Rules and Pitfalls

- **Bump `VERSION` before generating:** Running `tools/notes.ts` before updating `VERSION` stamps the old version on the notes.
- **Do not write notes by hand:** Always start from the `node tools/notes.ts <from-tag> <to-tag>` draft.
- **Do not reorder sections:** Always keep `## Breaking`, then `## Added`, then `## Fixed`.
- **Do not re-add `internal` items:** PRs labeled `internal` are intentionally excluded; never include them even on request.
- **Do not edit `CHANGELOG.md`:** The release job generates and overwrites it.
- **Do not use the old release spreadsheet:** It is deprecated and ignored.
- **Do not merge without `#releases` review:** Every release—no matter how small—needs a second review of `## Breaking` in `#releases`.

## Troubleshooting

- **Output says `no PRs found`:** `<from-tag>` and `<to-tag>` are likely reversed. Swap the two tags and run `node tools/notes.ts <from-tag> <to-tag>` again.
- **Command exits with code `2`:** Missing or invalid arguments. Verify both `<from-tag>` and `<to-tag>` are provided (see `node tools/notes.ts --help`).
