---
id: REQ3
guid: 34c6fd5a-e37b-44d4-92f7-67210b03aec3
---

A folder declares the route its content ships on in `<folder>/.kaal/config/release.conf`: one or more non-comment lines, each one route of branch steps joined by `->`. A route either ends at `main` (a shipping route, for example `any -> wire/* -> main`) or starts at `main` (a SYNC route, for example `main -> kaal/**`); it names `main` nowhere else. `any` is any branch and a step may be a glob (`*`). Routes are pure shipping: no gates, any length. Configs are read from a checkout of `main`, never from the delivery under judgement. Resolution is bottom-up from a changed path and the nearest config wins; a path with no config anywhere is ungoverned.

`kaal-releases route --root <main-checkout> --from <branch> --into <branch> <path>...` answers whether a delivery from one branch into another fits the routes of its paths, under the common KAAL command contract of SHARES (`kaal-shares/result@1`, exit codes 0 to 3, help), with no envelope or exit-code mapping of its own. PASS (exit 0) when every path fits or is ungoverned; FAIL (exit 1) listing each refused path with the reason; UNKNOWN (exit 2) when a config cannot be read or parsed, a nested config weakens its ancestor, or no path is given, never a pass; ERROR (exit 3) when the command is misused. A governed path fits when `--from` and `--into` match two consecutive steps of any route of its nearest config. `--sync` is a fact the consumer establishes from Git (the head is main's tip merged into the collector, nothing else) and passes in: the command reads no Git. With it the source of the delivery is `main` for the hop, an explicit SYNC never falls back to a shipping route, a SYNC into `main` is refused, and the result's `detail.sync` records it. It is not an authorization, and the route stays content-blind: a faithful SYNC is judged by CHANGES, not here.

Every step of a shipping route other than `any` and `main` is reserved exclusively for the paths whose route includes it, on the hop into it and the hop out of it: a delivery whose source or target matches a reserved step may carry only such paths, and an ungoverned path cannot use a reserved step. The destination of a SYNC route is not reserved: a SYNC carries no content of its own, and reserving a collector would refuse ordinary deliveries into it. A nested config may add steps but keeps every route of its nearest ancestor config, each with its steps in order; one that drops a step or a route is a config problem (UNKNOWN), so a nested folder cannot bypass its ancestor. The evidence is in the result's `detail`: the reserved steps and, per path, its config, route and verdict (`fits`, `ungoverned`, `refused`).

Configuration discovery fails closed: a symlink on a config location (`.kaal`, `.kaal/config` or `release.conf`) is never followed, whatever it points to, and answers UNKNOWN naming the location, so no config can be read from outside the authoritative main checkout; other symlinks are not followed either.

The package delivers a Skill, `kaal-releases`, that tells an agent how to split a mixed delivery using `route`: read the refused paths, move each onto the branch step its route names, ship a rule change first under the old route, and run `route` on every resulting delivery.

The command reads only the configs. It does not read the delivery's content or Git, enforce anything, ship, tag or publish, or import another KAAL capability; SHARES is the one allowed common dependency, for the contract only.

**Verified by:** TC7.
