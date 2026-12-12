---
name: release-notes
description: Draft, verify, and publish release notes for a release in this repository using VERSION and tools/notes.ts. Use when preparing release notes for a new release, generating a draft from git tags, or opening a release notes PR under docs/releases/.
---

# Release Notes

Produce release notes for a release from merged PR titles between two tags and publish them under `docs/releases/<version>.md`.

## Inputs

- Target release version (e.g. `1.4.3`)
- `<from-tag>` (previous release tag) and `<to-tag>` (new release tag)

## Procedure

1. **Bump `VERSION` first.**
   Update the version number in `VERSION` at the repository root before running any tooling. If `VERSION` is not bumped first, `tools/notes.ts` stamps the old version onto the notes.

2. **Generate the draft with the tool.**
   Do not write release notes from scratch by hand. Run:

   ```sh
   node tools/notes.ts <from-tag> <to-tag>
   ```

   This reads merged PR titles between `<from-tag>` and `<to-tag>` and prints a draft grouped by label. Run `node tools/notes.ts --help` if you need CLI usage details.

   - If the tool prints `no PRs found`, `<from-tag>` and `<to-tag>` are likely reversed. Swap them and re-run.

3. **Verify section order and exclusions.**
   Review the generated draft before publishing:
   - Keep sections in this exact order:
     1. `## Breaking`
     2. `## Added`
     3. `## Fixed`
     Never reorder them; the docs site parses release notes in this exact order.
   - Keep all PRs labelled `internal` excluded. Never add `internal` items back into the notes, even if someone asks.

4. **Write the approved draft to `docs/releases/<version>.md`.**
   Save the approved notes to `docs/releases/<version>.md`, where `<version>` matches `VERSION`.
   - **Never edit `CHANGELOG.md` by hand.** It is generated and overwritten by the release job.

5. **Open a PR for the release notes file only.**
   Open a pull request containing only `docs/releases/<version>.md`.

6. **Get a review of `Breaking` before merging.**
   Ask in `#releases` for a second pair of eyes on the `Breaking` section before merging. Do this for every release, even tiny ones.

## Do Not

- Do not write release notes by hand instead of running `node tools/notes.ts`.
- Do not run `node tools/notes.ts` before bumping `VERSION`.
- Do not reorder `Breaking`, `Added`, and `Fixed`.
- Do not re-add `internal`-labelled changes, even on request.
- Do not edit `CHANGELOG.md` manually.
- Do not merge without a `#releases` review of the `Breaking` section.
- Do not use the old spreadsheet workflow; it is obsolete.
