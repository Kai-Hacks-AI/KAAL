# AGENTS.md

This repository is governed by KAAL.

- `packages/` holds distributable capabilities.
- `engineering/` holds engineering and acceptance work.
- The KAAL Engine for this repository is `engineering/core`. Start with `engineering/core/AGENTS.md`.

## Foundation

`@kaihacksai/kaal-foundation` (`packages/kaal-foundation/`) is KAAL's one SHA-256.
- **When to use it.** Use it whenever KAAL code needs a SHA-256: Node ids, Seals, records and manifests. Never use `node:crypto` or a copied implementation for a KAAL digest.
- **The skill.** Read `packages/kaal-foundation/skills/kaal-foundation/SKILL.md`, which also ships as `skills/kaal-foundation/SKILL.md` in the package.
- **The commands.** Run them by the scoped package's own bin, as `node node_modules/@kaihacksai/kaal-foundation/bin/kaal-foundation.mjs …`, from the directory where the package is installed. Never use `npx kaal-foundation` or `npm exec … kaal-foundation`: those run whichever installed package owns `node_modules/.bin/kaal-foundation`, and npx may fetch an unrelated unscoped package.
  - `kaal-foundation sha256 [<file>…]` prints `<digest>  <file>`, and reads standard input when no file is given.
  - `kaal-foundation verify` checks an installed copy and ends in `verified`, `failed` or `cannot verify`.
- **What it holds.** Foundation holds only reviewed, provisional concerns, and it is not a utilities bucket. A new shared helper belongs to the capability whose meaning it carries, and anything that touches the operating system belongs to Hosting.

## Files a package ships

`engineering/acceptance/tarball-list.json` lists the files the `kaal-core` tarball must hold, and Acceptance compares the packed tarball with it.
- **When to run the check.** After a change that adds, renames or removes a file `kaal-core` ships (a new `dist/` file, a payload file, a doc).
- **The commands.** Build `kaal-core` (`npm run build` in `packages/kaal-core`), then `node engineering/acceptance/tarball-list.mjs --check`. It names each file added to the tarball or missing from it and exits 1. If the change is intended, run it with `--write` and commit the list in the same pull request. Never edit the list by hand.
