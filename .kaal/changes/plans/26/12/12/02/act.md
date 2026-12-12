# ACT - kaal-plans CHG11, the PLANS command speaks the SHARES contract

This retrospective covers [PLANS CHG11](../../../../../../../packages/kaal-plans/02-changes/CHG11/plan.md): the PLAN [#5000](https://github.com/Kai-Hacks-AI/KAAL/pull/5000), its amendment [#5003](https://github.com/Kai-Hacks-AI/KAAL/pull/5003) and the DO [#5008](https://github.com/Kai-Hacks-AI/KAAL/pull/5008). The `ready` command now prints one `kaal-shares/result@1` as its last line with exits 0, 1, 2 and 3, and `@kaihacksai/kaal-shares` is a declared dependency. GAP1 and its change Case TC44 were kept through the DO and retire here, their history in the PRs above.

## Liked

SHARES' library gave the envelope and exit mapping, so PLANS wrote only the mapping from its own verdict. The packed command, installed in a fresh consumer, printed the envelope.

## Learned

- A PLAN that amends a Case must also amend what the Case imports; TC5 was RED for the wrong reason until the narrow amendment #5003 added the `reported` import. Run the amended Cases against the reference behaviour before the PLAN merges.
- Installing a dependency creates `package-lock.json`; commit it with the DO.

## Lacked

The RH2 scorer and pilot still read the old `--json` output; they are reconciled in their own PLAN before any re-pin. `test:changes` stays RED on the old C1 work (G2, G3, B1, B3, B4). `verify self` and `verify standard` (SHARES REQ16) are not there yet.

## Longed For

Gaps 2 to 4 of rc.0: `verify self` and `verify standard`, the outside-in Skill with its command, and the readiness record. Then the eval re-pinned and approved, a run authorized by the Owner, and engineering's `KAAL plans` rows (WIRE needs Kai's go).

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset, WIRE or migration was done.
