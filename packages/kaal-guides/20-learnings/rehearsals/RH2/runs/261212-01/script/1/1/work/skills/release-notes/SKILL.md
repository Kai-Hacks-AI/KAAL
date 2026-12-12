---
name: release-notes
description: Generate, verify, and publish release notes for a repository release. Use when preparing release notes for a new version, bumping VERSION before drafting notes, running tools/notes.ts, creating docs/releases/<version>.md, or opening a release-notes pull request.
---

# Release Notes

Use this workflow to produce release notes for every release. Do not write release notes by hand from scratch, and ignore any legacy spreadsheet process (it is retired).

## Prerequisites

- The repository root contains `VERSION` (single-line version string, e.g. `1.4.2`) and `tools/notes.ts`.
- Know the previous release tag (`<from-tag>`) and the new release tag (`<to-tag>`).

## Procedure

Follow these steps in order:

### 1. Bump `VERSION` first

Update the version number in `VERSION` at the repository root **before** running the draft tool or doing anything else. The generator reads `VERSION` to stamp the release notes; skipping this step stamps the previous version onto the draft.

### 2. Generate the draft

Run the release-notes generator from the repository root:

```bash
node tools/notes.ts <from-tag> <to-tag>
```

- `<from-tag>` is the older/previous tag and `<to-tag>` is the newer/target tag.
- The tool reads merged PR titles between the two tags and prints a draft grouped by label.
- Exit codes: `0` on success, `2` on invalid or missing arguments (`node tools/notes.ts --help` prints usage).

### 3. Review and finalize the draft

Check the generated draft against these non-negotiable rules:

- **Section order:** Keep the sections in the exact order:
  1. `## Breaking`
  2. `## Added`
  3. `## Fixed`
  Never reorder these headings; the docs site parses the file in this exact order.
- **Exclude `internal` items:** PRs labelled `internal` are omitted by the tool. Never add `internal` items back into the release notes, even if someone asks.

### 4. Write the release file and open a PR

- Paste the approved draft into `docs/releases/<version>.md`, where `<version>` matches the bumped value in `VERSION`.
- Open a pull request containing **only** `docs/releases/<version>.md`.
- **Never edit `CHANGELOG.md` by hand.** `CHANGELOG.md` is auto-generated and overwritten by the release job.

### 5. Request review before merging

Before merging the pull request, ask in `#releases` for a second pair of eyes on the `## Breaking` section. Always do this, even for tiny or patch releases.

## Troubleshooting

- **Tool prints `"no PRs found"`:** The tag arguments are likely reversed. Swap `<from-tag>` and `<to-tag>` (older tag first, newer tag second) and re-run `node tools/notes.ts <from-tag> <to-tag>`.
- **Tool exits with code `2`:** Missing or invalid arguments. Run `node tools/notes.ts --help` to confirm usage.
