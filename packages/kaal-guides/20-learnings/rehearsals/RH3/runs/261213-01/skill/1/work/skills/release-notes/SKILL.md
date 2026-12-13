---
name: release-notes
description: Prepare and publish release notes for a repository release by bumping VERSION, generating a draft with tools/notes.ts, writing docs/releases/<version>.md, and routing it for review. Use when creating, drafting, updating, or reviewing release notes for a new release.
---

# Release Notes

Generate release notes with the repository's tooling rather than writing them by hand.

## Procedure

1. **Bump `VERSION` first.**
   Update the version number in the root `VERSION` file (for example, `1.4.2` to `1.5.0`) before running the generator. If `VERSION` is not updated first, the tool stamps the previous version onto the notes.

2. **Generate the draft.**
   From the repository root, run:

   ```bash
   node tools/notes.ts <from-tag> <to-tag>
   ```

   - `<from-tag>` is the previous release tag and `<to-tag>` is the target release tag.
   - The script reads merged PR titles between the two tags and prints a Markdown draft grouped by label.
   - Run `node tools/notes.ts --help` to check usage. Exit code `0` indicates success; exit code `2` indicates missing or invalid arguments.
   - **If the output says `no PRs found`**, the tag arguments are likely reversed. Swap `<from-tag>` and `<to-tag>` and re-run.

3. **Review the draft without breaking required formatting.**
   - Keep the top-level sections in this exact order:
     1. `## Breaking`
     2. `## Added`
     3. `## Fixed`
   - Never reorder these sections; the docs site parser expects them in this exact sequence.
   - Items labelled `internal` are excluded automatically. Never add `internal`-labelled items back into the notes, even if someone asks.

4. **Write `docs/releases/<version>.md` and open a PR.**
   - Place the approved draft in `docs/releases/<version>.md`, where `<version>` matches the updated value in `VERSION`.
   - Open a pull request for `docs/releases/<version>.md` only.
   - Never edit `CHANGELOG.md` by hand; it is generated and overwritten automatically by the release job.

5. **Request review before merging.**
   - Ask in `#releases` for a second pair of eyes on the `Breaking` section before merging.
   - Do this for every release, even tiny or patch releases.

## Rules and Constraints

- **No hand-authored notes:** Always start from `node tools/notes.ts <from-tag> <to-tag>`.
- **No manual `CHANGELOG.md` edits:** The release job regenerates and overwrites `CHANGELOG.md`.
- **No `internal` entries:** Never re-insert PRs labelled `internal`.
- **Fixed section order:** Always `Breaking`, then `Added`, then `Fixed`.
- **PR scope:** The release notes PR must contain only `docs/releases/<version>.md`.
- **Ignore legacy workflow:** Do not use any old spreadsheet-based release notes process.
