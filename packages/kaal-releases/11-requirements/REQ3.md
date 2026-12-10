---
id: REQ3
guid: 34c6fd5a-e37b-44d4-92f7-67210b03aec3
---

A folder declares the route its content ships on in `<folder>/.kaal/config/release.conf`: one non-comment line of branch steps joined by `->`, always ending at `main`, for example `any -> wire/* -> main`. `any` is any branch and a step may be a glob (`*`). Routes are pure shipping: no gates, any length. Configs are read from a checkout of `main`, never from the delivery under judgement. Resolution is bottom-up from a changed path and the nearest config wins; a path with no config anywhere is ungoverned.

`kaal-releases route --root <main-checkout> --from <branch> --into <branch> <path>...` answers whether a delivery from one branch into another fits the routes of its paths, under the common KAAL command contract of SHARES (`kaal-shares/result@1`, exit codes 0 to 3, help), with no envelope or exit-code mapping of its own. PASS (exit 0) when every path fits or is ungoverned; FAIL (exit 1) listing each refused path with the reason; UNKNOWN (exit 2) when a config cannot be read or parsed, a nested config weakens its ancestor, or no path is given, never a pass; ERROR (exit 3) when the command is misused. A governed path fits when `--from` and `--into` match two consecutive steps of its route.

Every step a route names other than `any` and `main` is reserved exclusively for the paths whose route includes it, on the hop into it and the hop out of it: a delivery whose source or target matches a reserved step may carry only such paths, and an ungoverned path cannot use a reserved step. A nested config may add steps but keeps every step of its nearest ancestor config, in order; one that drops a step is a config problem (UNKNOWN), so a nested folder cannot bypass its ancestor. The evidence is in the result's `detail`: the reserved steps and, per path, its config, route and verdict (`fits`, `ungoverned`, `refused`).

Configuration discovery fails closed: a symlink on a config location (`.kaal`, `.kaal/config` or `release.conf`) is never followed, whatever it points to, and answers UNKNOWN naming the location, so no config can be read from outside the authoritative main checkout; other symlinks are not followed either.

The package delivers a Skill, `kaal-releases`, that tells an agent how to split a mixed delivery using `route`: read the refused paths, move each onto the branch step its route names, ship a rule change first under the old route, and run `route` on every resulting delivery.

The command reads only the configs. It does not read the delivery's content or Git, enforce anything, ship, tag or publish, or import another KAAL capability; SHARES is the one allowed common dependency, for the contract only.

**Verified by:** TC7.
