---
id: CHG29
guid: 422384fd-7df8-4263-96ca-cfa5af11341f
---

# PLAN - the KAAL workflows run the PACKAGES tool through one place, so they survive PACKAGES moving to TypeScript

## Why

PACKAGES CHG25 moves the tool from `packages/kaal-packages/skills/kaal-packages/scripts/*.mjs` to TypeScript source in `13-source`. Today three workflow sources run it by that path and make the tool tarball with `npm pack packages/kaal-packages`: `kaal-hosts.yml` (`prepare hosts`, lines 80 to 82), `kaal-guides.yml` (base and head SHARES, lines 58 to 60 and 109 to 110) and, in the open DO #4514, `kaal-publishing.yml`. When CHG25 reaches main these rows would fail on a missing file, on every pull request. BOOTS' fixture also uses the installed path; that is BOOTS' to fix, not part of this Change. The workflows must keep working whichever of the two layouts main has, so that the promotion order of CHG25 and of the WIRE does not matter.

## From

Each workflow repeats the same three commands with the path of the `.mjs` file and `npm pack` of the package.

## To

1. **One place knows how the PACKAGES tool is run and how its tool tarball is made:** `engineering/.kaal/wiring/workflows/packages-tool.sh`, owned by Engineering, beside `standard.md`. Run as `packages-tool.sh pick <package-dir>`, `packages-tool.sh pack <handoff>` or `packages-tool.sh ship ...` (every verb PACKAGES has), it runs the verb with the tool the checkout holds: the TypeScript source under `13-source` run directly by Node 24 when it exists, else the `.mjs` Skill scripts that exist today. The tool tarball is made once per run by the same script (`packages-tool.sh tool-tarball`) and its digest is printed.
2. **Every workflow row calls it and no workflow names a PACKAGES file or an `npm pack` of PACKAGES:** `kaal-hosts.yml`, `kaal-guides.yml` and `kaal-publishing.yml` (the publishing DO takes it in its own amendment, or this Change does when both are on main). Behaviour and outputs of every row stay as they are; only how the tool is reached changes.
3. **Both layouts work now.** The script chooses by what the checkout contains, so the workflows run before and after CHG25, and no row is skipped, softened or marked UNKNOWN to cover the move. A layout with neither is UNKNOWN (exit 2), never a silent fallback.
4. **The way the tool is made after CHG25 is PACKAGES' to state** (BLK1). This Change writes the TypeScript branch of the script to that statement and invents none. **Amendment (CPO hold on promotion #4585).** The statement is PACKAGES' `14-operations/run-from-checkout.md` (CHG25 GAP4): `pick`, `ship` and `confirm` run from the TypeScript source; the tool tarball is `npm pack <dist>` of the Pick output of PACKAGES itself, offline and without a seed; and `pack` runs the **built command** of that dist (`<dist>/skills/kaal-packages/scripts/kaal-packages.js`) with `--tool-tarball`, because Pack checks the tarball against the running installation. The TypeScript branch of `packages-tool.sh` follows exactly that; a Pick output without a built command is UNKNOWN (exit 2). The first DO ran `pack` from the source, which that statement says cannot work: found by running it against the exact PACKAGES collector revision. [GAP2](gaps/GAP2-pack-runs-the-built-command.md) and TC606 (RED) hold this. TC600 follows narrowly: the Pick-output fixture of its TypeScript layout gains the built command, which `pack` now runs; no assertion of TC600 changes and nothing is weakened.
5. **Later (not this Change):** the planned `prepare packages` row makes the tool tarball once and the other workflows consume it by digest; then `packages-tool.sh` shrinks to that consumption. The script is the single place to change.
6. **Changes the workflow sources and one new script only.** The WIRE that replaces the three `.github/workflows/kaal-*.yml` files is the Owner's own go on the exact pull request and travels alone, after CHG25 is known and before it is promoted. No ruleset or required check changes.

7. **Continuity is shown by running the verbs, not by choosing a path (CPO review on #4530).** The script passes the verb's standard output and exit status through unchanged: a verb that prints a result document and exits 0, 1, 2 or 3 is seen by the workflow exactly so. `packages-tool.sh pack` adds `--tool-tarball <the tool tarball of this run>` itself, so no row builds that argument. `packages-tool.sh tool-tarball` makes one valid tarball (it lists with `tar -tzf`), prints its path and its digest (`sha512-` and the base64 of the file), and the digest equals the file's.
   - **TypeScript layout (the target contract, PACKAGES #4535, the Owner approved it verbally):** the tool tarball is the `npm pack` of the **Pick output**. The script runs Pick on the package folder from the TypeScript source (Node 24 runs it directly, no seed tarball), takes the `dist` folder the Pick result names, and runs `npm pack` on that folder. The tarball made is the one printed and the one Pack receives.
   - **Legacy `.mjs` layout (kept):** the tool tarball is the `npm pack` of the package folder as the checkout holds it, as the workflows do today.
   - BLK1 is **not GREEN** until its required supplier evidence exists on main (PACKAGES CHG25 delivering the TypeScript source and its Pick output). The TypeScript branch is written to the contract and is shown by TC600 against a fake tool; it is not shown against the real tool until then. A statement of BLK1 that differs leads to a further amendment, never to a guess in the script.
8. **TC600 therefore runs a fake tool, in each of the two layouts,** that echoes its arguments as a result document and exits with a status taken from the arguments. In both: Pick and Ship pass the document and each exit status through; Pack receives the `--tool-tarball` of the run; the tool tarball is valid, its printed digest equals the file's, and the same tarball is what Pack received. In the TypeScript layout the fake `pick` also answers with a `dist` folder holding a marker file, and the tarball must hold that marker (it is the pack of the Pick output) and must not hold the package folder's other files (no seed, no package-root pack).

9. **Two Cases of closed Changes read the old call text and are updated narrowly (amendment before the DO).** TC49 (CHG28 GAP1) finds the order `kaal-packages.mjs pick`, `pack`, `ship`, then `npm stage publish` in the publishing job, and the CHG20 GAP1 Case finds `kaal-packages.mjs pick packages/kaal-shares` and two `--tool-tarball`. Each assertion keeps its meaning and moves to the new call: the order is `packages-tool.sh pick`, `packages-tool.sh pack`, `packages-tool.sh ship`, then `npm stage publish`; the head Pick is `packages-tool.sh pick packages/kaal-shares`; and both Packs call `packages-tool.sh pack`, which adds `--tool-tarball` itself, which TC600 shows. Nothing else in those Cases changes, no assertion is dropped, and the completed PLANs of CHG20 and CHG28 are not amended.

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-packages-tool-after-typescript.md) | After CHG25, the one documented way to run Pick, Pack, Ship and Confirm from a checkout, and to make the tool tarball Pack needs, with Node 24 and no seed tarball. | PACKAGES |

## Because

A workflow that names another package's internal file breaks whenever that package moves. One place to change keeps the move to one edit, and keeps CHG25 from being held by Engineering or the reverse.

## Cases

[TC600](gaps/GAP1-workflows-reach-the-packages-tool-through-one-place.case.test.ts) verifies [GAP1](gaps/GAP1-workflows-reach-the-packages-tool-through-one-place.md). RED today.

[TC606](gaps/GAP2-pack-runs-the-built-command.case.test.ts) verifies [GAP2](gaps/GAP2-pack-runs-the-built-command.md). RED today: the TypeScript branch runs `pack` from the source.

## Out of scope

PACKAGES' own change (CHG25), the BOOTS fixture, the `prepare packages` row, any ruleset or required check, and the WIRE.
