---
name: release-notes
description: Generate, review, and publish release notes for a repository release. Use when preparing release notes, drafting a release entry under docs/releases/, or running tools/notes.ts between release tags.
---

# Release Notes

Use this procedure to produce release notes for every release. Do not write release notes from scratch by hand.

## Procedure

1. **Bump `VERSION` first.**
   Update the version number in `VERSION` at the repository root before running any generator command. Running the tool beforehand stamps the previous version onto the notes.

2. **Generate the draft.**
   Run the generator with the previous and target release tags:
   ```bash
   node tools/notes.ts <from-tag> <to-tag>
   ```
   Run `node tools/notes.ts --help` if you need CLI usage details.
   - If the tool prints `no PRs found`, the tags are likely reversed; swap `<from-tag>` and `<to-tag>` and run it again.

3. **Review and preserve the draft structure.**
   The tool reads merged PR titles between the two tags and groups them by label.
   - Keep the sections in this exact order:
     1. `## Breaking`
     2. `## Added`
     3. `## Fixed`
     Never reorder these sections; the docs site parses them in this order.
   - Leave out anything labelled `internal`. The tool excludes `internal` PRs; do not add them back even if asked.

4. **Write the release notes file.**
   Save the approved draft to `docs/releases/<version>.md`, where `<version>` matches `VERSION`.
   - Never edit `CHANGELOG.md` by hand; it is generated and overwritten by the release job.

5. **Open a PR for the release notes file only.**
   Create a pull request containing only `docs/releases/<version>.md`.

6. **Get a review of `Breaking` before merging.**
   Ask in `#releases` for a second pair of eyes on the `Breaking` section before merging the PR. This is required for every release, including small or patch releases.

## Verification

Before merging or handing off, confirm:

- [ ] `VERSION` was bumped before `node tools/notes.ts` was run.
- [ ] The draft is saved at `docs/releases/<version>.md` matching `VERSION`.
- [ ] Sections are ordered `## Breaking`, `## Added`, `## Fixed`.
- [ ] No `internal`-labelled items were added back.
- [ ] `CHANGELOG.md` was not edited.
- [ ] The PR includes only `docs/releases/<version>.md`.
- [ ] Review of the `Breaking` section was requested in `#releases`.
