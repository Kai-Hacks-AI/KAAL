# ACT - kaal-plans CHG13, a plan file is judged alone

This retrospective covers [PLANS CHG13](../../../../../../../packages/kaal-plans/02-changes/CHG13/plan.md): the PLAN [#5057](https://github.com/Kai-Hacks-AI/KAAL/pull/5057) and the DO [#5117](https://github.com/Kai-Hacks-AI/KAAL/pull/5117). `kaal-plans verify <plan.md>` reads one plan file and prints one `kaal-shares/result@1`: PASS for a well-formed plan, FAIL with a `STRUCTURE` finding per field, ERROR for misuse or an unreadable file. It judges structure and never readiness. GAP1 and its change Case TC49 were kept through the DO and retire here, their history in the PRs above.

## Liked

The SHARES envelope and the fixture pattern of CHG11 made the command a small addition with no change to `ready`. Two guards in TC48 stayed GREEN before and after, which the PLAN had said in advance, so no Case was bent to be RED.

## Learned

- A Case that is GREEN at the PLAN because a wrong use is already an ERROR is a guard, not a failure of the PLAN: say so in the PLAN and make the Case RED on one distinguishing fact (here the diagnostic code `PLAN_UNREADABLE`).
- The Cases of REQ20 read fixtures only; the command needed no change to the conformance walk because folders named `fixtures` are skipped.

## Lacked

`verify self` and `verify standard` are still missing, as is the readiness record. The `kind` frontmatter is required only by `verify`: plans in Change folders do not carry it and are still read by `ready`. Discovering plans by `kind` across a folder waits for `list` (roadmap N5). That Pick and Pack deliver the command is PACKAGES' to report. `test:changes` stays RED on the old C1 work (G2, G3, B1, B3, B4).

## Longed For

`verify self` and `verify standard` (next PLAN), the `02-plans` scope with its own `release.conf` (roadmap S3), the scorer reconciled and RH2 re-pinned, then the plan model of rc.1.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset, WIRE or migration was done.
