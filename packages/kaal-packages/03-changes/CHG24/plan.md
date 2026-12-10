# PLAN - CHG24, Pack checks a tarball in one pass

## Intent

Kai (12-08) asked for the next small Change after CHG23: the measured cost of the suite is not setup, it is Pack. Pack verifies a tarball by listing it and then running `tar -xOf` once per file, and each of those reads the archive from the start. The cost grows with the square of the file count. Pack does this twice per run: for the package it packs, and for the PACKAGES tool tarball it was given (`--tool-tarball`), which carries the bundled dependencies. On this repository one `pack` takes about 47 s, nearly all of it this check. The suite pays it in every Case that packs.

Pack runs this check for every package it packs, not only for PACKAGES itself, so the fix helps HOSTS, SHARES and GUIDES builds too.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-one-pass-tarball-check.md) | One `tar` process per file, so a tarball of N files is read N times. | The tarball is extracted once into a private directory and every file is compared there. The number of `tar` processes does not depend on the number of files. |
| [GAP2](gaps/GAP2-tool-tarball-created-once.md) | Every Case file packs the tool tarball again. | A tarball is created once per run. When a run supplies a prepared tool tarball and its integrity, a Case reads it and checks the integrity, and never packs it again. |

Change Cases:

- [TC55](gaps/GAP1-one-pass-tarball-check.case.test.mjs) counts the `tar` processes Pack starts, through a counting `tar` placed first on `PATH`: 283 today for a tool tarball of 276 files, and it must be under 10. Its other tests make a tool tarball in which one path is a symbolic link, and one in which it is a hard link (the list of paths is still the expected one), and require the refusal to name the link and `tar` never to be asked to extract (`-x`). A changed tool tarball must still be refused, which passes today and guards the new extraction. The second link test and the one-pass test are RED until the DO.
- [TC56](gaps/GAP2-tool-tarball-created-once.case.test.mjs) runs a real Case `setup()` with a prepared tool tarball (`KAAL_PACKAGES_TOOL_TARBALL` and `KAAL_PACKAGES_TOOL_INTEGRITY` in the environment, made by `npm pack` once in the test) and requires that the Case holds that very file and that no tarball is created in its directory. A prepared tarball whose bytes differ from the supplied integrity must make `setup()` throw. Both are RED until the DO. After CHG23 reaches this collector, the same assertions are repeated for its source tier in the SYNC amendment, since both `setup()` functions decide through one fixture function.

The requirement Case [T3](../../11-requirements/T3-pack-verifies-handoff.test.mjs) (TC3, REQ3) already refuses a tarball whose content differs, and it must stay green. REQ3 and every other requirement stay as they are.

## What stays the same, and what gets stricter

- The result is the same: the same files compared by the same size and integrity, the same errors for a changed file or a changed file list, the same receipt. Pick, Ship and Confirm are untouched.
- The list check stays first: the archive must hold exactly the selected paths, so every entry is a known `package/<path>` before anything is extracted.
- The extraction is the stricter part. It goes into a fresh private directory, without owner or permission restore, and the check refuses any entry that is not a regular file (a symbolic or hard link) before reading it. Today a link entry would be read through `tar -xOf` as its stored target. A link in an npm tarball is not expected, so a refusal is the safe reading: the check lists the entry types first (`tar -tvzf`), refuses any entry that is not a regular file, names the link in the message, and only then extracts. TC55 covers both kinds of link.

## Not in this Change

- Skipping Pack's check of the tarball it is given. Kai's rule is that each tarball is created once and everything downstream reuses it by digest. That is GAP2 for the Cases: the tarball is made once and every Case reuses it. Pack itself keeps verifying the tarball it is handed, because skipping on a digest the caller supplies would trust that digest. With GAP1 the check costs seconds, not 47 s.
- The CI row that makes the tool tarball once (`prepare packages`) and passes its path and integrity to the Cases. That row belongs to Engineering's KAAL packages workflow (step 8 of the PACKAGES sequence) and needs Kai's go to wire. Until it exists, a run supplies nothing and each Case packs the tool tarball for itself, as today. The same rule holds for each consumer package's tarball in its own prepare step: that is the workflow's, not this Change's.
- The test layout, which is CHG23.

## PACKAGES' offer, and a need to Engineering

PACKAGES creates and verifies tarballs, so the other packages (HOSTS, SHARES, GUIDES and the rest) do not repeat that in their own workflows. PACKAGES offers, for any package, one prepare step: Pick, Pack and the tarball check, giving the tarball, its path and its integrity. Everything that follows only reads the tarball by that integrity.

What PACKAGES checks in another package is that it is a compliant package: its layout, its manifest, that Pick finds it ready and that Pack makes a tarball that matches. It never looks at that package's content or behaviour. Their own `verify <package>` rows do that.

The need is [BLK1](blocks/BLK1-engineering-prepare-row.md): a prepare row in Engineering's workflow that makes each tarball once and hands its path and integrity on. It is a need, not a solution written into their workflow. A WIRE needs the Owner's go.

## Scope

PLAN only. The DO changes `verifyTarball` in `skills/kaal-packages/scripts/pack.mjs` and adds `preparedToolTarball` to the fixtures, used by the Cases' `setup()` helpers, and nothing else. Evidence for the DO, before and after (the time of one `pack`, of the whole suite, and the digests, all in the DO PR, not left to the ACT): the Pick and Pack digests (verdict, identity digest, content integrity, tarball integrity) for SHARES main in the `dist` layout, SHARES #4358 in the Skill layout, HOSTS and GUIDES main, identical; the time of one `pack` and of the whole suite; and the whole suite green. No publication, WIRE, permission or ruleset change.

## Amendment 1

TC55 rebuilt its modified tool tarballs with `tar -czf archive package`, which adds a directory entry `package/`. The list of paths then never matched, so the tests were refused for that reason and the changed-file test passed for the wrong one. TC55 now writes the archives without a directory entry (a list of the files), so each is refused for its own reason: the changed file asserts `changed selected content: package.json`, and the link tests assert that the refusal names the link. No other Case, no requirement and no target changes.

## Amendment 2 - convergence with CHG22 and CHG23, and reuse shown in both fixture tiers

CHG22 and CHG23 are on main and this collector now merges them. Three Case changes follow, and nothing else: no requirement, no target and no behaviour of Pack changes.

1. **Source tier.** TC55 and the source-tier tests of TC56 take `setup` from `fixtures/source.mjs`, the tier the Cases use after CHG23. The source tier decides the prepared tool tarball through the same `preparedToolTarball()` that the end to end `setup()` uses, as this PLAN said it would. TC56 therefore asserts, for the source tier, what it asserts today for the end to end tier: given a prepared tool tarball and its integrity the Case holds that very file and creates no tarball in its directory, and a prepared file whose bytes differ from the supplied integrity makes `setup()` throw.
2. **End to end tier.** TC56 keeps its two tests of the real `setup()` of `pick-pack.mjs`, so reuse is shown in both tiers. That is the one Case outside `11-requirements/e2e/` that runs the real setup, because reuse in that tier can only be shown by running it. TC54 of the closed CHG23 names this one exception, by path, in its first test. TC54 and TC53 retire with the next Change that retires the Cases of closed Changes.
3. **Folder.** The Change folder is `03-changes/CHG24`.

Evidence for the DO: the combined suite on Node 24, prepared reuse in both tiers shown by TC56 (all four tests green), Pack time and suite time with and without a prepared tool tarball, and Pick and Pack digests for SHARES, HOSTS and GUIDES unchanged.
