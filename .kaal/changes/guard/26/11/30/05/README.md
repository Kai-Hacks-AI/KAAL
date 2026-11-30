# Guard: judge adapters for ask (PLAN)

Capability: Guard. `guard/C232`, Cases `guard/T1925` and `guard/T1926` (ids from Core).
Collector: kaal/guard/judge-adapters, cut from the C228 collector (it builds on `ask`). Destination: main after guard/C228, queued behind the 2 Dec delivery.

## Request

Controls' judges are pure library functions with their own call and answer shapes: `judgeAllowedRed({ complete, observed, allowed })` answers `{ verdict: PASS | FAIL | UNKNOWN, plain, held, findings }` (C222), and `judgeMergeRoute({ complete, kind, route, policy })` answers `{ verdict, allowed, findings }` (C229). `ask` (guard/C228) calls `judge(facts, records)` and reads `{ verdict: PASS | HELD | FAIL, route, reason, next }`. Without a bridge every declaration needs a wrapper file per judge. Guard owns no judge and writes none; it only needs to call Controls' functions as they are.

## Change

PLAN of the boundary, travelling alone: guard/T1925 and guard/T1926 in engineering/guard/testing.md, the Change row in engineering/guard/change.md and the RED file engineering/guard/acceptance/judge-adapters.red.mjs.

1. **A named export, with static input.** A guard entry may name a function: `"judge": { "module": "<path>", "export": "judgeMergeRoute", "input": { "policy": { "direct": ["Hotfix"] } } }`. `ask` calls it with one object that holds the observed facts and the declared `input` side by side (the record bodies under `records` when the entry references any), as Controls' functions take. Without `export`, the call is unchanged: `judge(facts, records)`.
   **Observed facts are authoritative.** A declaration is static configuration and cannot manufacture evidence. The runtime facts are applied last, so they win. A declared `input` that carries a key the runtime facts also carry, or a reserved evidence key (`complete`, `observed`, `records`), is refused: the answer is cannot judge, and the reason names the key. A declaration therefore cannot turn incomplete evidence into a PASS. The fail-closed behaviour and the Guard/Controls ownership split are unchanged: Guard still writes no judge.
2. **Reading Controls' answer shape.** `ask` reads PASS, FAIL and UNKNOWN as it reads PASS, HELD/FAIL and anything else; the route is the judge's `route`, or the first of its `allowed`; the reason is `reason`, or `plain`, or the findings joined; `next` is the judge's `next`, or the findings. A `held` list or flag on a PASS makes the answer `held`. Nothing is invented: what a judge does not say stays empty, and an answer without a route is still cannot judge or held by the fail-closed rule of guard/C228.

## Verification

- guard/T1925: a judge named by `export` is called with the facts and the static input and its answer is read in Controls' shape: PASS with `allowed` is allowed with the first route, FAIL with findings is held with the findings as reason and next, UNKNOWN is cannot judge, and a PASS that carries `held` is held.
- guard/T1926: the call without `export` is unchanged, a missing export, or an export that is not a function, is cannot judge with guidance, and a declared `input` that carries an evidence key (`complete`, `observed`, `records`) or a key the runtime facts also carry is cannot judge naming the key, so a declaration with `complete: true` cannot turn incomplete evidence into a PASS.

## Scope

Narrow. Guard writes no judge, wires no CI and installs no Controls code: it calls what the declaration names. The judges themselves are Controls' (C222, C229) and not on main yet, so the Cases use fixed fixtures of their answer shapes. The scripts change in one place (`ask.mjs`), within the Skill's two scripts (guard/F19, guard/T45).

## Boundary

No WIRE, no ruleset edit, no retirement.
