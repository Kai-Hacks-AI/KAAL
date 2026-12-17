# ACT - Engineering CHG53: the installed Skill folders `.agents/` and `.claude/` get the route of `.github/`

This retrospective covers [CHG53](../../../../../../../engineering/.kaal/02-changes/CHG53/plan.md): PLAN [#5025](https://github.com/Kai-Hacks-AI/KAAL/pull/5025) and DO [#5026](https://github.com/Kai-Hacks-AI/KAAL/pull/5026). Kai asked to lock down `.agents` and `.claude` first, as the simplest case. Now two route sources exist, `engineering/13-source/agents/config/release.agents.conf` and `engineering/13-source/claude/config/release.claude.conf`, each holding exactly `any -> wire/* -> main` and `main -> kaal/**`. TC648 (the sources hold exactly those two routes) and TC649 (the real route command, through `route-line.sh`, refuses `feature/x` into main, accepts `wire/x`, accepts main into a collector) are GREEN 4/4. Nothing is installed: neither folder exists on main, and the conf of each is placed by a WIRE with Kai's own go.

## Liked

- The change was as small as the request: two sources of two lines, the route that already locks `.github/`, and no ruleset, since `route` is already required.
- The CPO's recommendation to keep both confs in one Change and one WIRE kept the Change a single decision.

## Learned

- A route is enough to lock a folder that does not exist yet: once its conf is on main, the first path under it is already governed, so nothing can slip in before the lock.
- Locking the folder moves a cost to the installer: a Skill install must now produce its change on a `wire/*` branch. That is BOOTS' to answer, not this Change's.

## Lacked

- No run of the real row on a pull request into `.agents/` or `.claude/` yet: TC649 runs the script, not the workflow. The WIRE and one refused pull request are the witness.
- Which change types the folders accept (`changes.conf`) is CHANGES' side and is not declared.

## Longed For

Promotion, then one WIRE of both confs (Kai decides one or two) with his own go on its exact PR, then the same for `.kaal` once its installed part and its authored configuration are sorted out.

## Closed

The Change is closed on its collector `kaal/engineering/agents-claude-routes`. Nothing is claimed about `main` before the promotion.
