---
name: release-notes
description: Draft and prepare release notes for a repository release using `VERSION` and `tools/notes.ts`, writing `docs/releases/<version>.md` in the required format and following the team's PR and review rules. Use when asked to create, generate, draft, update, or publish release notes for a release.
---

# Release Notes

Generate release notes using the repository's tooling rather than writing them by hand. Ignore any legacy spreadsheet workflow; it is deprecated.

## Workflow

Follow these steps in order:

1. **Bump `VERSION` first.**
   Update the version number in the repository root `VERSION` file (for example, `1.4.2`) **before** running the notes tool or doing anything else. Otherwise, the tool stamps the old version number onto the draft.

2. **Generate the draft with `tools/notes.ts`.**
   Run the generator from the repository root with the older tag first and the target tag second:

   ```bash
   node tools/notes.ts <from-tag> <to-tag>
   ```

   - Reads merged PR titles between `<from-tag>` and `<to-tag>` and prints a draft grouped by label.
   - Run `node tools/notes.ts --help` to view usage.
   - Exit codes: `0` on success, `2` on missing or bad arguments.

3. **Verify section order and exclusions.**
   - Keep the sections in this exact order:
     1. `## Breaking`
     2. `## Added`
     3. `## Fixed`
   - **Never reorder these sections** — the docs site parses release notes in this exact order.
   - **Never include `internal`-labelled changes.** The tool omits anything labelled `internal`; do not add those items back even if someone asks.

4. **Write `docs/releases/<version>.md`.**
   Put the approved draft into `docs/releases/<version>.md`, where `<version>` matches the new version in `VERSION` (for example, `docs/releases/1.4.2.md`).
   - **Never edit `CHANGELOG.md` by hand.** It is generated automatically and overwritten by the release job.

5. **Open a PR for that file only.**
   Open a pull request containing **only** `docs/releases/<version>.md`.

6. **Request review in `#releases` before merging.**
   Ask in `#releases` for a second pair of eyes on the `Breaking` section before merging. Always do this, even for tiny releases.

## Troubleshooting

- **Tool prints `no PRs found`:** `<from-tag>` and `<to-tag>` are probably reversed. Swap them and re-run `node tools/notes.ts <from-tag> <to-tag>`.
- **Tool exits with code `2`:** Both `<from-tag>` and `<to-tag>` are required. Run `node tools/notes.ts --help` to check usage.

## Hard Rules

- Do **not** write release notes by hand; always generate the draft with `node tools/notes.ts`.
- Do **not** run `tools/notes.ts` before bumping `VERSION`.
- Do **not** reorder `## Breaking`, `## Added`, and `## Fixed`.
- Do **not** add `internal`-labelled items back, even if someone asks.
- Do **not** edit `CHANGELOG.md` by hand.
- Do **not** include other files in the release notes PR (only `docs/releases/<version>.md`).
- Do **not** merge without asking in `#releases` for a second pair of eyes on the `Breaking` section.
