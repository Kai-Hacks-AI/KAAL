# DO - kaal-plans CHG13: a plan file is judged alone

Implements the [CHG13 PLAN](../../../../../../../packages/kaal-plans/02-changes/CHG13/plan.md) ([#5057](https://github.com/Kai-Hacks-AI/KAAL/pull/5057)). `kaal-plans verify <plan.md>` reads one plan file and prints one `kaal-shares/result@1`: PASS when the frontmatter has `kind: plan`, its own `id` and `guid`, an `id` that is not a Change id and no `status` or `release`; FAIL with a `STRUCTURE` finding per field; ERROR for a missing or extra argument (`USAGE`) or an unreadable file (`PLAN_UNREADABLE`). It judges structure and never readiness. The usage, `help` and the Skill text name it. GAP1 and its change Case TC49 stay through the DO and retire at the ACT. No Case text was changed in the DO.

Not claimed: that Pick and Pack deliver it is PACKAGES' to report. Observed in a scratch copy only: Pick reports `ready-to-pack` with no advisory, and the command installed from the packed tarball in a fresh consumer prints PASS for a well-formed plan.

Execution evidence (Node 24): `npm run test:source`: 73 tests, 73 pass, 0 fail, TC47 and TC48 among them. `npm run test:changes`: 29 tests, 2 pass (TC49 among them), 5 fail, 20 skipped, 2 todo; the 5 failures are the old C1 work (G2, G3, B1, B3, B4), RED by design and unchanged.
