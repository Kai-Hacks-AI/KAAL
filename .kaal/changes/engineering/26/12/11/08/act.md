# ACT - Engineering CHG52: `.githooks/` gets a route

This retrospective covers [CHG52](../../../../../../../engineering/.kaal/02-changes/CHG52/plan.md): PLAN [#5024](https://github.com/Kai-Hacks-AI/KAAL/pull/5024) and DO [#5039](https://github.com/Kai-Hacks-AI/KAAL/pull/5039). The Change was first planned as a pre-push hook; the CPO held it, and it was re-scoped to the smaller thing that matters now: `.githooks/` follows the same route as `.github/`. The DO adds one source, `engineering/13-source/githooks/config/release.githooks.conf`, with two routes: `any -> wire/* -> main` and `main -> kaal/**`. TC646 and TC647 are GREEN 2/2. No hook, no activation. The earlier pre-push plan is parked in `/mnt/project-files/engineering/chg52-pre-push-parked/`.

## Liked

- Re-scoping instead of defending the first plan: the route is what protects the folder, a hook can follow later as its own Change.
- The CPO review approved the exact agreed route source with no hooks or activation.

## Learned

- Removing the last file of a Change folder removes the folder in Git; the `gaps/` directory had to be recreated.
- Kai's rule that CPO comments on a PR are his own words saved a round trip on the re-scope.

## Lacked

- Nothing is installed. The source is not `.githooks/.kaal/config/release.conf` until a WIRE copies it, and no pull request has yet been refused by it.

## Longed For

After the promotion by Promoting, one WIRE of the conf into `.githooks/.kaal/config/release.conf` (byte-identical to the source) with Kai's own go on that exact PR, then a refused pull request as the witness. A pre-push hook stays a separate, later Change.

## Closed

The Change is closed on its collector `kaal/engineering/githooks-pre-push`. Nothing is claimed about `main` before the promotion.
