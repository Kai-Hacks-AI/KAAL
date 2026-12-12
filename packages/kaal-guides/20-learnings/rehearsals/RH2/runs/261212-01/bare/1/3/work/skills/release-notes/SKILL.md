---
name: release-notes
description: Prepare and publish release notes for a repository release by bumping VERSION, generating the draft with tools/notes.ts, writing docs/releases/<version>.md, and following the team's formatting, PR, and #releases review rules. Use when creating, drafting, updating, or publishing release notes for a release.
---

# Release Notes

Use this workflow whenever preparing release notes for a release in this repository. Do not write release notes from scratch by hand, and ignore any legacy spreadsheet process.

## Inputs Needed

Confirm before starting:
- Target release version (matching the format in `VERSION`, e.g. `1.4.2`)
- `<from-tag>` (previous release tag) and `<to-tag>` (new release tag)

## Workflow

### 1. Bump `VERSION` first
Update the `VERSION` file at the repository root to the new release version **before** running the generator or doing anything else. If `VERSION` is not bumped first, the tool stamps the old version number onto the notes.

### 2. Generate the draft
Run the generator from the repository root:

```bash
node tools/notes.ts <from-tag> <to-tag>
```

- Run `node tools/notes.ts --help` to check CLI usage. Exit code `0` indicates success; exit code `2` indicates missing or invalid arguments.
- The tool reads merged PR titles between `<from-tag>` and `<to-tag>` and prints a Markdown draft grouped by label.
- **If the tool prints `"no PRs found"`**, the tags are likely reversed—swap `<from-tag>` and `<to-tag>` (older tag first, newer tag second) and re-run.

### 3. Review and finalize the draft
Check the generated Markdown against these strict rules:
- **Section order is fixed:** `## Breaking`, then `## Added`, then `## Fixed`. **Never reorder** these sections—the docs site parses them in this exact order.
- **Exclude `internal` items:** PRs labelled `internal` are omitted by the tool. **Never add `internal` items back in**, even if someone asks.

### 4. Write `docs/releases/<version>.md`
Place the approved draft in `docs/releases/<version>.md`, where `<version>` matches the updated `VERSION` file (for example, `docs/releases/1.5.0.md`).

- **Never edit `CHANGELOG.md` by hand.** `CHANGELOG.md` is generated and overwritten automatically by the release job.

### 5. Open a PR for that file only
Open a pull request containing **only** `docs/releases/<version>.md`.

### 6. Get `#releases` sign-off before merging
Before merging the PR, ask in `#releases` for a second pair of eyes on the `## Breaking` section.

- This review is required for **every** release, even tiny ones. Do not merge without it.

## Pre-Merge Checklist

- [ ] `VERSION` at the repo root was bumped before running `node tools/notes.ts`
- [ ] Draft was generated with `node tools/notes.ts <from-tag> <to-tag>` (not written by hand)
- [ ] Sections are in exact order: `## Breaking` → `## Added` → `## Fixed`
- [ ] No `internal`-labelled entries were added back
- [ ] Notes are saved in `docs/releases/<version>.md` and `CHANGELOG.md` was not edited
- [ ] Pull request modifies only `docs/releases/<version>.md`
- [ ] A second reviewer in `#releases` has been asked to review the `## Breaking` section before merge
