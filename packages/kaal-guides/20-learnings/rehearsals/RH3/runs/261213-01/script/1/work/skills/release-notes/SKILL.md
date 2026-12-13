---
name: release-notes
description: Generate, verify, and submit release notes for a repository release using `VERSION` and `tools/notes.ts`. Use when preparing release notes for a new version, drafting a release notes PR, or troubleshooting the release notes generator.
---

# Release Notes

Prepare release notes by bumping `VERSION`, generating the draft with `tools/notes.ts`, publishing the approved draft to `docs/releases/<version>.md`, and getting review on breaking changes before merge. Do not write release notes by hand, and ignore any legacy spreadsheet process (it is retired).

## Workflow

1. **Bump `VERSION` first.**
   Update the version number in `VERSION` at the repository root before running any tooling. Running the generator before bumping `VERSION` stamps the previous version onto the notes.

2. **Generate the draft from merged PRs.**
   Run the generator with the previous tag first and the target tag second:

   ```bash
   node tools/notes.ts <from-tag> <to-tag>
   ```

   The script reads merged PR titles between `<from-tag>` and `<to-tag>` and prints a Markdown draft grouped by label. Run `node tools/notes.ts --help` to see usage (exit `0` on success, `2` on bad or missing arguments).

3. **Review and validate the draft.**
   - Keep the section headings in this exact order:
     1. `## Breaking`
     2. `## Added`
     3. `## Fixed`
   - Never reorder these sections; the docs site parser depends on this exact order.
   - Leave out anything labelled `internal`. Do not add `internal` items back in, even if someone asks.

4. **Save the approved draft and open a PR.**
   - Write the approved draft to `docs/releases/<version>.md`, where `<version>` matches `VERSION`.
   - Open a pull request containing `docs/releases/<version>.md` only.
   - Never edit `CHANGELOG.md` by hand; it is generated and overwritten by the release job.

5. **Request review before merging.**
   Ask in `#releases` for a second pair of eyes on the `## Breaking` section before merging. Do this for every release without exception, including small or patch releases.

## Hard Rules

- **Do not draft by hand:** always generate the initial draft with `node tools/notes.ts <from-tag> <to-tag>`.
- **Order of operations:** bump `VERSION` before running `tools/notes.ts`.
- **Fixed section order:** always `## Breaking`, then `## Added`, then `## Fixed`.
- **No `internal` entries:** items labelled `internal` stay excluded regardless of requests.
- **Do not touch `CHANGELOG.md`:** the release job generates and overwrites it.
- **No spreadsheet workflow:** disregard any old spreadsheet instructions.
- **Mandatory `#releases` review:** always get a second review of `## Breaking` before merging.

## Troubleshooting

- **Output says `no PRs found`:** `<from-tag>` and `<to-tag>` are probably reversed. Swap them so the older tag is first and the newer tag is second, then re-run `node tools/notes.ts <from-tag> <to-tag>`.
- **Exit code `2`:** arguments are missing or malformed. Run `node tools/notes.ts --help` and pass both `<from-tag>` and `<to-tag>`.

## Checklist Before Merge

- [ ] `VERSION` was bumped before generating the draft.
- [ ] Draft was generated with `node tools/notes.ts <from-tag> <to-tag>`.
- [ ] Sections appear in the exact order `## Breaking`, `## Added`, `## Fixed`.
- [ ] No `internal`-labelled items were added back.
- [ ] Approved draft is saved at `docs/releases/<version>.md` and the PR contains only that file.
- [ ] `CHANGELOG.md` was not edited.
- [ ] A second reviewer was asked in `#releases` to review the `## Breaking` section.
