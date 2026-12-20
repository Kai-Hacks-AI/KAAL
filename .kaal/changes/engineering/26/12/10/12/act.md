# ACT - Engineering CHG45: the sync route and the conf types have sources on main

This retrospective covers [CHG45](../../../../../../../engineering/.kaal/02-changes/CHG45/plan.md): PLAN [#4848](https://github.com/Kai-Hacks-AI/KAAL/pull/4848), SYNC [#4873](https://github.com/Kai-Hacks-AI/KAAL/pull/4873) and DO [#4875](https://github.com/Kai-Hacks-AI/KAAL/pull/4875). The sources `engineering/.kaal/wiring/config/release.github.conf` (the routes `any -> wire/* -> main` and `main -> kaal/**`) and `changes.github.conf` (the types `standard:wire`, `standard:sync`, `emergency`) now exist. TC631 (RELEASES block), TC632 (CHANGES block) and TC633 (the sources) are GREEN, 7/7, against the commands of main. Nothing is wired: `.github` is untouched, no ruleset or required check changed.

## Liked

- The blocks stated the needs of RELEASES and CHANGES as Cases that had to be GREEN first, so the DO was only two small files.
- Cases ran the real commands taken from `origin/main`, so a source that main cannot read would have failed.

## Learned

- A collector cut before its supplier Changes landed needs one SYNC before the DO; SYNC #4873 took main's version of seven CHANGES paths, which only the newer main promotions had changed.
- A first TC632 mistook WIRE for SYNC; the Case must follow the supplier contract (base, head, main), not the shape of the neighbour.

## Lacked

- The binding of a route to a type (the `KAAL changes / type` row) is CHG44's and not planned again yet.
- Nothing shows yet that GitHub reads the copied confs the same way; the WIRE validation does.

## Longed For

Promotion, then two separate WIREs, each with the Owner's own go: `release.conf` into `.github/.kaal/config/`, then `changes.conf`. Then the CHG44 re-plan.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion.
