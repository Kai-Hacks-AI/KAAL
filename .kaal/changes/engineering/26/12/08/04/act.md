# ACT - Engineering CHG21: kaal-hosts runs its own Cases on three operating systems with nothing but kaal-hosts

This retrospective covers [CHG21](../../../../../../../engineering/.kaal/02-changes/CHG21/plan.md): PLAN [#4370](https://github.com/Kai-Hacks-AI/KAAL/pull/4370) and DO [#4372](https://github.com/Kai-Hacks-AI/KAAL/pull/4372). The source `engineering/.kaal/wiring/workflows/kaal-hosts.yml` has a path trigger on `packages/kaal-hosts/**`, one check per Linux, Windows and macOS, checks out the pull request head SHA, and in the package runs `npm ci --ignore-scripts`, `npm run build` and `npm test`. It uses no kaal-tests, SHARES, PACKAGES, selection helper or report.

## Liked

TC40 (3 of 3) is GREEN. The package scripts exist (HOSTS CHG14 DO #4373: lock file, `build` = `tsc -p tsconfig.json --outDir dist`, `test` = `node --test`). The three steps were run locally on Linux at HOSTS head `a56aa5ae`: 100 tests, 87 pass, 0 fail, 13 skipped, exit 0.

## Learned

- A plain `node --test` on the HOSTS head before CHG14 failed only because the Cases import the package by name and its exports point at an unbuilt `dist/`. HOSTS building itself (Kai, 12-08) removes that, with no other package in the path.
- The 13 skipped tests were not examined here; they are HOSTS' own and are carried in the run output, not hidden.

## Lacked

- **No CI run on any of the three operating systems yet.** The workflow is installed only by a WIRE (Owner's GO given to prepare it, 12-08 09:57); until it is on `main` no GitHub run exists. The only execution evidence is Linux, local. Windows and macOS are unexercised.
- The WIRE itself, and making any of the checks required, which is a ruleset change for the Owner.

## Longed For

The first real run on a HOSTS pull request after the WIRE: three checks, each bound to the pull request head SHA, recorded here as a follow-up note by this thread before HOSTS is promoted.

## Closed

The Change is closed on its collector with the live three-OS evidence outstanding, named above and not waived. Nothing is claimed about `main` before the promotion and the WIRE. No `.github` file, ruleset or required check was changed.
