# ACT - Engineering CHG29: the KAAL workflows run the PACKAGES tool through one place

This retrospective covers [CHG29](../../../../../../../engineering/.kaal/02-changes/CHG29/plan.md): PLAN [#4530](https://github.com/Kai-Hacks-AI/KAAL/pull/4530) with amendment [#4547](https://github.com/Kai-Hacks-AI/KAAL/pull/4547), and DO [#4573](https://github.com/Kai-Hacks-AI/KAAL/pull/4573). The workflow sources `kaal-hosts.yml`, `kaal-guides.yml` and `kaal-publishing.yml` no longer name a PACKAGES file or pack the tool: they call `engineering/.kaal/wiring/workflows/packages-tool.sh` (`pick`, `pack`, `ship`, and `tool-tarball` once per run). The script takes the TypeScript source of the tool when the checkout holds it, else the `.mjs` scripts, else exits 2 (UNKNOWN). Two Cases of closed Changes (CHG20 GAP1 and CHG28 TC49) follow the one call place, as item 9 allows.

## Liked

- TC600 runs a fake tool in each of the two layouts, so continuity is shown by running the verbs, not by choosing a path.
- Both layouts work now. The workflows run before and after the PACKAGES TypeScript move, and no row is skipped, softened or marked UNKNOWN to cover the move.

## Learned

- A DO that was built on a history merged with main and then flattened showed 186 files and could not be reviewed (#4550, closed). The clean way was a SYNC (#4551, a pure merge, checked by recomputing the merge tree) and then the DO on the collector tip with only the six `engineering/` files.
- The first red `verify kaal-guides` on the SYNC looked like the base-guard mismatch. Reading the two reports showed it was not: the base and the candidate steps give the same 25 GREEN and 2 UNKNOWN, and the two UNKNOWN are GUIDES block Cases that need `KAAL_OBSERVED_COMMIT`, which the step does not supply. That is a separate defect, with no Change started.

## Lacked

- The TypeScript branch of the script follows the statement of PACKAGES' target contract (#4535, BLK1 not yet GREEN) and invents none. The branch is shown only against a fake tool until PACKAGES CHG25 lands; the target layout contract remains to be verified then.
- The installed `.github/workflows/kaal-*.yml` still hold the old call text until the WIRE.

## Longed For

A `prepare packages` row that makes the tool tarball once per run, so the other workflows consume it by digest and `packages-tool.sh` shrinks to that consumption.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset, required check, registry setting or publication was changed. Replacing the three installed workflow files is a WIRE that needs the Owner's own go on the exact pull request, and it has to land before PACKAGES CHG25 promotes.
