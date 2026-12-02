# C74 change

## What is built (in the DO)

`packages/kaal-engineering/skills/kaal-engineering/scripts/check-layout.mjs` stops running `git` through `spawnSync`/`execSync`. Every call goes through Hosting (`executeSync`, or the Hosting reader that already answers it: `readFile`, `readRef`, `revision`, `list`), handed in as a plain function where the judge is pure. Behaviour is unchanged: its existing Cases stay GREEN and none is edited. The file's name is removed from the ratchet list of engineering/C70 in the same change, which is what shrinks it.

## One new Case

T2030 (F272), RED in this PLAN (`.red.mjs`): the source text of `packages/kaal-engineering/skills/kaal-engineering/scripts/check-layout.mjs` contains no direct `git` invocation (`spawnSync`, `spawn`, `execSync`, `execFileSync`, `execFile` or `exec` with `git` as the program) and reads the platform only through `@kaihacksai/kaal-hosting`. RED today.

## Not here

No WIRE, workflow, ruleset or flag. No change of what the file judges. Other owners move their own files (Release, Guard, Controls) under their own PLANs; the ratchet of C70 drives the list to zero.
