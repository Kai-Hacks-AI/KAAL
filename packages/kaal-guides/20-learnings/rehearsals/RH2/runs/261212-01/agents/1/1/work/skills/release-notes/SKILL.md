---
name: release-notes
description: Generate, verify, and publish release notes for a release in this repository using `VERSION` and `tools/notes.ts`. Use whenever preparing, drafting, updating, or opening a PR for release notes.
---

# Release Notes

Use this procedure to produce and publish release notes for a release. Do not write release notes by hand.

## Procedure

1. **Bump `VERSION` first.**
   Update the version number in `VERSION` at the repository root before running any tooling. If `VERSION` is not bumped first, the generator stamps the previous version onto the notes.

2. **Generate the draft.**
   Run:
   ```sh
   node tools/notes.ts <from-tag> <to-tag>
   ```
   The tool reads merged PR titles between the two tags and prints a draft grouped by label. Run `node tools/notes.ts --help` if you need usage details.

   - If the tool prints `no PRs found`, the `<from-tag>` and `<to-tag>` arguments are likely reversed; swap them and re-run.

3. **Verify the draft structure and content.**
   - **Section order:** Keep sections in the exact order `## Breaking`, `## Added`, `## Fixed`. Never reorder them—the docs site parses release notes in this fixed order.
   - **Excluded items:** Items labelled `internal` are omitted by the tool. Never re-add `internal` items, even if requested.

4. **Publish the approved draft.**
   - Write the approved draft to `docs/releases/<version>.md`, where `<version>` matches `VERSION`.
   - Never edit `CHANGELOG.md` by hand; it is generated and overwritten by the release job.
   - Open a pull request containing **only** `docs/releases/<version>.md`.

5. **Request review before merging.**
   Ask in `#releases` for a second pair of eyes on the `Breaking` section before merging. This review is required for every release, including small or patch releases.

## Pre-merge Checklist

- [ ] `VERSION` at the repo root was bumped before running `node tools/notes.ts`.
- [ ] Draft was generated with `node tools/notes.ts <from-tag> <to-tag>` (not written by hand).
- [ ] Sections are ordered `## Breaking`, `## Added`, `## Fixed`.
- [ ] No `internal`-labelled entries were added back.
- [ ] `CHANGELOG.md` was not edited.
- [ ] The release notes PR includes only `docs/releases/<version>.md`.
- [ ] A second review of the `Breaking` section has been requested in `#releases`.
