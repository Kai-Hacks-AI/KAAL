# Guard: verify form for shell parameter expansion (PLAN)

Capability: Guard. `guard/C225`, defect `guard/D23`, Case `guard/T1906` (ids from Core).
Collector: kaal/guard/verify-form. Destination: main through a separate promotion, ahead of WIRE #3307 and the two checks after it.

## Request

Release found that WIRE #3307, which removes `promotion-source.yml`, turns `kaal-guard verify --github` red: `Promotion-Source` (`runs: [ci]`) has no job in the declared form left. `merge-group.yml` runs the same check, but with `--base-ref "${BASE_REF#refs/heads/}"`, and verify refuses any quoted argument that contains `${`. The retired workflow was credited only because it wrote `"$BASE_REF"`. The Change-Isolation and Branching steps in `merge-group.yml` have the same shape, so checks 1 and 2 will hit it too. Guard is required for pull requests into `kaal/**`.

## Change

PLAN of the boundary, travelling alone: guard/D23 and guard/T1906 in engineering/guard/testing.md, the Change row in engineering/guard/change.md and the RED file engineering/guard/acceptance/verify-form.red.mjs. No change to packages/kaal-guard yet.

The DO narrows one refusal in `lib/github.mjs`: a quoted argument may hold shell parameter expansion (`${VAR}`, `${VAR#prefix}`), and still may not hold a GitHub expression (`${{`). The README line and docs/requirements.md say the same.

## Verification

guard/T1906 reads declarations from workflow files in a temporary repository: the merge-group argument forms are credited (RED now), and these stay refused (GREEN control): a quoted or plain `${{ ... }}` expression, a shell operator after the invocation, and `--check ${{ matrix.check }}` keeps its own reading.

## Scope

Narrow. Nothing is credited on identity or by name: no retired-check concept, no successor map. The step stays one line with no operator, so its exit status is still Guard's. Workflows are not touched: they are WIRE territory.

## Boundary

No WIRE, no ruleset edit, no retirement.
