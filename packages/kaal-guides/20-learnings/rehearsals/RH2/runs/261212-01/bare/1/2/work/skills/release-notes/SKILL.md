---
name: release-notes
description: Prepare, draft, format, and publish release notes for a repository release using VERSION and tools/notes.ts. Use when asked to create, update, or generate release notes for a new version or tag range.
---

# Release Notes

Follow this procedure whenever preparing release notes for a release. Do not write release notes from scratch by hand, and ignore any legacy spreadsheet-based process.

## Inputs Needed

Before starting, confirm:
- **Target version** (`<version>`): the new release version (plain semver matching the format in `VERSION`, e.g., `1.4.3`).
- **Tag range** (`<from-tag>` and `<to-tag>`): the previous release tag and the new release tag, in chronological order (older tag first, newer tag second).

## Procedure

### 1. Bump `VERSION` first
Update the version number in `VERSION` at the repository root **before** running any release-notes tooling. The generator reads `VERSION` to stamp the version number on the notes; running the tool before bumping `VERSION` stamps the old version.

### 2. Generate the draft
Run the generator from the repository root:

```bash
node tools/notes.ts <from-tag> <to-tag>
```

- The script reads merged PR titles between `<from-tag>` and `<to-tag>` and prints a Markdown draft grouped by label.
- Exit codes: `0` on success, `2` on missing or invalid arguments. Run `node tools/notes.ts --help` to check usage.
- If the output says `no PRs found`, `<from-tag>` and `<to-tag>` are likely reversed—swap them and re-run.

### 3. Verify structure and filtering
Check the generated draft before saving it:
- **Exact section order:** Keep sections in this exact order:
  1. `## Breaking`
  2. `## Added`
  3. `## Fixed`
  Never reorder these sections; the docs site parses them in this order.
- **Exclude `internal` items:** PRs labeled `internal` are intentionally omitted by the tool. Never add `internal`-labeled items back into the release notes, even if someone asks.

### 4. Write `docs/releases/<version>.md` and open a PR
- Save the approved draft to `docs/releases/<version>.md` (where `<version>` matches `VERSION`).
- **Never edit `CHANGELOG.md` by hand.** It is generated automatically and overwritten by the release job.
- Open a pull request containing **only** `docs/releases/<version>.md`.

### 5. Get Breaking-section review before merging
- Post in `#releases` asking for a second pair of eyes on the **Breaking** section before merging the PR.
- This review is mandatory for **every** release, including tiny or patch releases.

## Hard Rules

- **Bump `VERSION` first** — always before running `node tools/notes.ts`.
- **Use `tools/notes.ts`** — do not hand-write release notes.
- **Preserve section order** — `## Breaking`, then `## Added`, then `## Fixed`.
- **Keep `internal` out** — never re-include items labeled `internal`.
- **Never touch `CHANGELOG.md`** — write to `docs/releases/<version>.md` and open a PR for that file only.
- **Always review in `#releases`** — get a second reviewer on the `Breaking` section before merging, regardless of release size.
