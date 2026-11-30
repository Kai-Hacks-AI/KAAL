# Guard: walk declarations and ask (PLAN)

Capability: Guard. `guard/C228`, Cases `guard/T1914` to `guard/T1917` (ids from Core).
Collector: kaal/guard/walk-declarations. Destination: main through a separate promotion, queued behind the 2 Dec delivery. Preparing this PLAN does not wait for it.

## Request

Kai's target for Guard: a capability, a Change and a delivery folder declare what is guarded, and Guard walks the folders for those declarations. Guard is a convenience product and a simple surface for an agent: an agent asks "may I do this, and by which route?" and gets one answer from the declarations on the way up from the target and Controls' judgment. The same answer comes from the hook and from CI, because all three read the same declarations. Allowed-RED records (`<kind>-red.json`) stay where they belong; the `guard.json` in the folder it guards references them and wires their runs; Guard never holds an allowance, Controls judges.

## Change

Guard is a Skill: deterministic tooling in `skills/kaal-guard/scripts/`, judgement guidance for the agent in `SKILL.md`.

1. **Declaration walk and stacking.** `scripts/walk.mjs` collects every `guard.json` from a target path up to the repository root, nearest first. They stack: each declaration applies to the action, and a nested one can only add to its parents, never replace or bypass them. Each declaration's own judge runs; the answers combine to the strictest: `cannot judge` anywhere in the stack is `cannot judge`, else `held` anywhere is `held` (with every reason and every `next`), else `allowed`, with the permitted routes the intersection of the declared routes, so a nested declaration cannot widen a parent's. The route an allowed answer selects belongs to that intersection; an empty intersection, or a judge naming a route outside it, is `held` (with `next` saying which routes are permitted), never `allowed` without a usable route. A module path in a `guard.json` resolves from its own folder, and a declaration reads only its own folder's references.
2. **Ask.** `scripts/ask.mjs` takes an action and a target (`ask merge #3303`, `ask run planned-red <folder>`), walks the stack of declarations, gathers facts, calls the judge each declaration names, and prints one JSON answer: `{ answer: "allowed" | "held" | "cannot judge", route, routes, reason, next }`, where `next` is the guidance for the agent: what was refused, why, and which route to take next ("enable auto-merge", "raise it as a hotfix"). It never acts. The judge's PASS is `allowed`, HELD is `held`, FAIL is `held` with its reason, and anything else is `cannot judge`. A missing declaration, a missing judge, an unreadable fact or a judge that answers UNKNOWN is `cannot judge`, never `allowed`.
3. **References.** A declaration references a record by relative path (`planned-red.json`, a baseline, a defect-folder file) and a judge by control id and station. Guard reads the record and passes it to the judge; it holds none. A reference to a missing record is `cannot judge`.
4. **One answer for every surface.** The agent, the pre-push hook and a CI step call the same function with the same declaration and facts and print the same JSON (`--surface agent|hook|ci` changes only how the answer is carried: text for an agent, exit status for the hook and CI). On CI Guard answers loud: besides the exit status it prints the same answer text as `ask`, as a workflow error annotation and in the step summary, so the agent reading the log is told what was refused, why and which route to take, not only that a check is red.

The declaration format, in one folder's `guard.json`:

```json
{ "guards": [ { "action": "merge", "routes": ["auto-merge", "hotfix"], "judge": { "control": "controls/CTL39", "station": "Promoting" } },
              { "action": "planned-red", "records": ["planned-red.json"], "judge": { "control": "controls/judgeAllowedRed" } } ] }
```

For the merge ask, the judge is Controls' `judgeMergeRoute({ complete, kind, route, policy })` (C229, pure; not on main yet, so referenced by its Change): `policy` is `{ direct: [<kind>, ...] }` and may be carried by the `merge` entry of `guard.json`, `complete: true` only when Guard read every fact, and the verdict maps as PASS to allowed with the route in `allowed`, FAIL `direct-merge-not-allowed` to held, UNKNOWN to cannot judge. For the planned-red ask it is `judgeAllowedRed` (C222). Guard writes neither.

The format is the PLAN's proposal; the DO may rename keys but not change what each part means.

## Verification

Four Cases, RED until the DO (engineering/guard/acceptance/walk-declarations.red.mjs):

- guard/T1914: the walk collects every `guard.json` from the target up to the root, nearest first, so a nested declaration stacks on its parents and cannot bypass them; a target with none is answered as none.
- guard/T1915: ask returns the judge's answer (allowed with route, held with reason and `next` guidance) and never acts; in a stack the strictest answer wins (a parent's hold stands over a nested allow, the routes are the intersection, cannot judge anywhere is cannot judge, and an empty intersection of routes is held, never allowed); a missing judge, an unreadable fact or an UNKNOWN judgment is `cannot judge`, never `allowed`.
- guard/T1916: the same declaration and facts give the complete same answer (answer, route, routes, reason, next) through `--surface agent`, `hook` and `ci`, held answers included; only the carrier (`text`, exit status) differs; on `ci` the output also carries the answer text with `next`, word for word the text `ask` prints for an agent, as an error annotation and a summary line.
- guard/T1917: a referenced record is read and handed to the judge, Guard keeps none; a reference to a missing record is `cannot judge`.

## Amendment

The DO found that guard/T45 (`requirements-installation.test.mjs`) asserts the Skill carries no script, and the Script bullet of guard/F19 says "none", so scripts in the Skill need a narrow amendment before the DO changes the Case. guard/F19's Script bullet now names the two scripts, and guard/T45 expects exactly them, each importing only Node's own modules and its sibling, with no consumer named. The Skill is an installed directory asset, so the scripts are catalogued in `contract.json` and installed with the Skill; the lifecycle Cases that list the installed files follow. The Case that expresses this is `engineering/guard/acceptance/skill-scripts.red.mjs`, RED until the DO, which then changes guard/T45 itself and removes the RED file.

## Amendment 2 (the CPO's review of the DO, #3333)

Two assertions are added to Cases already planned, at the CPO's request, and travel in the DO: guard/T1915 also asserts that `ask` fails closed when no `routes` list is declared (cannot judge with guidance, never `allowed` with no route), and guard/T1917 also asserts that a malformed referenced record is cannot judge with recovery guidance, not an exception. No new Case id. Both were RED on the DO's first head.

## Scope

Not in this Change: any judge. Controls owns `judgeAllowedRed` (C222) and the "merged without auto-merge" judgement; Release owns routes, gates and lanes; Engineering owns `flags.json`. Guard calls them through the declaration. No CI or hook is changed here: wiring `ask` into CI is Release's WIRE with its own go. Migrating T32, T34, T35 and the identity pin to declarations follows as separate Changes, each travelling alone. The package layout migration (Guard is 5 of 6) is its own Change.

## Boundary

No WIRE, no ruleset edit, no retirement.
