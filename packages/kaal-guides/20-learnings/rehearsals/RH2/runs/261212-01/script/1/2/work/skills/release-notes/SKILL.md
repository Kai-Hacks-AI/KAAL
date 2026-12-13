---
name: release-notes
description: Draft, review, and publish release notes for a repository release. Use when preparing release notes for a new version, running the release notes tool, or opening a release notes PR.
---

# Release Notes

Follow this procedure whenever preparing release notes for a release. Do not write release notes by hand, and do not use the deprecated spreadsheet process.

## Workflow

### 1. Bump `VERSION` first

Update the version number in `VERSION` at the repository root **before** running the draft tool. If `VERSION` is not updated first, the tool stamps the previous version onto the notes.

### 2. Generate the draft

Run the release notes script from the repository root:

```bash
node tools/notes.ts <from-tag> <to-tag>
```

- `<from-tag>` is the earlier release tag and `<to-tag>` is the newer release tag.
- The script reads merged PR titles between the two tags and prints a draft grouped by label.
- Run `node tools/notes.ts --help` for usage. The script exits `0` on success and `2` on invalid arguments.
- **Troubleshooting:** If the script prints `no PRs found`, the tags are likely in the wrong order. Swap `<from-tag>` and `<to-tag>` and run it again.

### 3. Verify structure and filtering

Before finalizing the draft, verify both rules:

- **Exact section order:** Keep sections strictly in this order:
  1. `## Breaking`
  2. `## Added`
  3. `## Fixed`

  Never reorder these sections; the docs site parses them in this exact order.
- **Exclude `internal` items:** Anything labelled `internal` is left out of release notes. Never put `internal` items back in, even if someone asks.

### 4. Write the release file and open a PR

- Put the approved draft in `docs/releases/<version>.md`, where `<version>` matches the bumped value in `VERSION` (for example, `docs/releases/1.5.0.md`).
- Open a PR for `docs/releases/<version>.md` **only**.
- **Never edit `CHANGELOG.md` by hand.** `CHANGELOG.md` is generated and overwritten automatically by the release job.

### 5. Request review before merging

Before merging the release notes PR, ask in `#releases` for a second pair of eyes on the `## Breaking` section. Always do this, even for tiny releases.

## Pre-merge checklist

- [ ] `VERSION` at the repo root was bumped before running `node tools/notes.ts`.
- [ ] Notes were generated with `node tools/notes.ts <from-tag> <to-tag>` (not written by hand).
- [ ] Headings appear in the exact order: `## Breaking`, `## Added`, `## Fixed`.
- [ ] No `internal`-labelled items are included.
- [ ] Draft is saved to `docs/releases/<version>.md` and `CHANGELOG.md` was not edited.
- [ ] The PR touches only `docs/releases/<version>.md`.
- [ ] A second reviewer was requested in `#releases` for the `## Breaking` section.
