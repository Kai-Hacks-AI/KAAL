# ACT - Every PACKAGES command follows the common command contract (CHG26)

This retrospective covers the PLAN [#4463](https://github.com/Kai-Hacks-AI/KAAL/pull/4463), the SYNC [#4890](https://github.com/Kai-Hacks-AI/KAAL/pull/4890) with the index rows [#4895](https://github.com/Kai-Hacks-AI/KAAL/pull/4895), the amendments [#4902](https://github.com/Kai-Hacks-AI/KAAL/pull/4902) (TC61 hands Pack the tool tarball, TC60 to TC62 use the source tier setup) and [#4909](https://github.com/Kai-Hacks-AI/KAAL/pull/4909) (BLK3, Engineering CHG48, with the block Case TC78), and the DO [#4904](https://github.com/Kai-Hacks-AI/KAAL/pull/4904), on the collector `kaal/engineering/kaal-packages-chg26`.

## Liked

The change was small to state and stayed small. `help`, `--help` and `-h` print plain help; a wrong invocation is a conforming ERROR result; Pick and Pack keep their own report whole in `detail.report` of the common result; `list <dir>` reads the `kaal` declaration. SHARES says what conforms (TC60 to TC62 ask its library), and PACKAGES restates none of it. Handoff and tarball files on disk did not change, so the Pick and Pack digests did not either. Two enduring Cases (TC76 for REQ14, TC77 for REQ16) now carry the requirements.

## Learned

- A SYNC is pure. The hand-resolved `requirements.md` was a content decision inside a SYNC; the CPO asked for main's file byte for byte and the rows came back in a PLAN amendment. SYNC first, Change second.
- A Case written before the layout it runs on rots. TC61 called `pack` without the tool tarball that CHG25 made mandatory, and TC60 to TC62 used the real setup that CHG23 reserves for e2e. Both were found by running the Cases against the DO, and both went through a narrow amendment before the DO changed anything.
- Listing the readers of an output shape first paid off. Twelve Cases, the helper, `bind` and Ship/Confirm read the old shape; Ship and Confirm accept the Pack result as printed, so a caller that redirected stdout to `pack.json` keeps working.
- A change of what a tool prints reaches the workflows that read it. Engineering answered that no WIRE is needed (its CHG48 makes `packages-tool.sh` print one shape), and the cross-scope rule turned that answer into a block with a Case instead of a note in a PR body.

## Lacked

- Engineering CHG48 on main. BLK3 and TC78 hold the promotion of this collector until Engineering's TC637 is GREEN in a supplied, complete Observer report bound to a commit on main.
- A SHARES declaration file. PACKAGES keeps the temporary local declaration of CHG25 and widened it by nothing; its retirement is the rc.1 release block named in the PLAN.

## Longed For

The rest of step 6 (the shared `bind` helper and the CHG8 and CHG10 Cases promoted) and the move of PACKAGES onto HOSTS (step 7). CHG29 (verify package source and artifact) builds on this DO.

## Closed

The Change is closed on its collector. Nothing is claimed about `main`, and CHG25 and CHG26 are not promoted before Engineering CHG48. No npmjs staging or publication, WIRE, credential configuration, permission or ruleset change was done or authorized.
