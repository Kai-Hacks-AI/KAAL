# ACT - kaal-releases CHG3: a delivery travels the route its paths declare

This retrospective covers [CHG3](../../../../../../../packages/kaal-releases/02-changes/CHG3/plan.md): the PLAN [#4571](https://github.com/Kai-Hacks-AI/KAAL/pull/4571) and the DO [#4577](https://github.com/Kai-Hacks-AI/KAAL/pull/4577), both on main, and the RH1 eval run as its own PDCA on `eval/kaal-releases` (PLAN #4589, DO #4595). Evidence stays in the Cases and in the run record `20-learnings/rehearsals/RH1/runs/261209-01` on that branch, not in this file.

## Liked

- The design came out of a short chat and stayed minimal: a route is a chain of branch steps ending at main, the nearest config wins, no config means ungoverned, and exclusivity is derived from the route instead of declared by markers.
- The Owner's reviews sharpened it twice without widening it: reserved steps are exclusive on both hops, and a nested config may only tighten.
- The eval ran as a PDCA with the eval agent separate from the author. The author reviewed the evidence first, then the CPO, then this ACT.

## Learned

- The route check needs the target branch as well as the source: `kaal/x -> main` carrying `.github/` must be refused while `kaal/x -> wire/x` passes.
- Fail closed means deciding where a config may be read from. A symlink on the config location is refused whatever it points to, which is stricter than "outside the checkout" and needs no target resolution.
- The Skill was a planned deliverable, not a documentation choice. Putting the guidance in `AGENTS.md` first was a deviation the Owner rightly refused.
- RH1 (exploratory, N=1 per arm): the Skill improved the main-authoritative process (arm 1 6/7 against arm 2 7/7); the Skill deployed under `.agents/skills/` was found unprompted (arm 3 7/7); final repository states were identical in all arms.
- An eval fixture can leak guidance: the consumer's `.gitignore` named `release-main/`, a hint every arm saw, and the installed `package.json` still held `scripts.build` with the Skill paths.
- Full isolation needs a setup that was not available. Recording the isolation actually achieved and reading the run as exploratory kept the eval moving.

## Lacked

- Fixture hygiene in RH1: drop the `release-main/` line from the `.gitignore` and strip `scripts.build` from the installed copy.
- Cleaner isolation than one VM with no filesystem sandbox, the KAAL `AGENTS.md` injected into every arm and self-reported transcripts, on a Node (22) below the declared one (24).
- More than one run per arm.
- A shared home for the Skill's evals; the Skill ships without an `evals/` folder.
- Any config on main: `.github/.kaal/config/release.conf` does not exist yet, so the command governs nothing.
- Cleanup of a stray branch, `claude/releases-chg3-do`, pushed by mistake and not deletable from the session.

## Longed For

In this order of need, each its own Change and decision: Engineering's `identify` decision and quiet `route` row (run from main), the WIRE that installs `.github/.kaal/config/release.conf` as `any -> wire/* -> main`, then the ruleset making `route` required; the eval branch name per package as a route question; a second RH1 run with the fixture fixes and better isolation. Each of the first three needs the Owner's own go.

## Closed

CHG3 is closed. No WIRE, ruleset, config installation, tag or publication was done or implied.
