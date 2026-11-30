# C229 change

## Reason

The Owner decided (30 Nov) that Controls owns the merge-route judgement: auto-merge is the default route, and a direct merge is allowed only for the kinds of change that a setup names (in KAAL, a hotfix). It does not exist yet. Guard's `ask <action> <target>` needs to call it before a merge, and a control needs the same judgement to report a change merged without auto-merge. This Change adds one pure function and its Skill reference, and nothing that acts: Guard gathers the facts and acts on the answer, Release owns the routes themselves and their gates.

## PLAN

1. Record the intent I57, the Requirement F252 and the Cases T1918 to T1920 (plain `.test.mjs`), enduring and RED now.
   - T1918: `judgeMergeRoute({ complete, kind, route, policy })` allows `auto` for every kind and `direct` only for the kinds in `policy.direct`; asked with no route it lists the allowed routes; a direct route of any other kind is FAIL with `direct-merge-not-allowed`; kinds are compared exactly; an incomplete run, an unreadable kind, route or policy, and a policy with a duplicate or empty kind are UNKNOWN with a cause and allow nothing, also when a direct route would otherwise fail.
   - T1919: `references/merge-route.md` exists, is reached from `adapter.md`, names the function, the routes, the policy, `complete`, UNKNOWN and the finding, says auto is the default and why direct is the exception, that the setup supplies the kinds, that the verdict is advice, that UNKNOWN allows nothing, that reviews and required checks are other judgements, and names no repository, platform, workflow or kind of change.
   - T1920: pure and deterministic: no import, no clock, environment or service, no setup named in the source, arguments unchanged and accepted frozen, the same answer whatever the order of keys and of `policy.direct`.
   - All three run GREEN against a scratch implementation (not committed: `scripts/merge-route.mjs`, `references/merge-route.md`, one link line in `adapter.md`): the package suite stays GREEN. Mutations each caught: a direct route always accepted, completeness ignored, a duplicate policy accepted, case folding of kinds, both routes always allowed, a module imported, the policy mutated.
2. `00-changes/C229-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C229`) lists T1918 to T1920. `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag or ruleset change in the PLAN.

## DO

Not authorized by this PLAN. On its merge into the collector `kaal/controls/merge-route`: add `scripts/merge-route.mjs`, `references/merge-route.md` and the link line in `adapter.md`; the entries of the three Cases leave `planned-red.json` and the mirror as each turns GREEN. Evidence in `change.md`: the package lane GREEN.

## For Guard (not part of this Change)

The call shape for `ask merge <target>`: Guard reads the kind of the change and its route from where a setup keeps them, reads the policy (`direct` kinds) from its own `guard.json`, states `complete: true` only when it read every fact, and calls `judgeMergeRoute`. PASS with `allowed` is the route to use; FAIL is held with `direct-merge-not-allowed`; UNKNOWN is cannot judge. Which kinds exist, who may merge and the required reviews and checks are not decided here.

## Not here

Release's route rules and gates, reviews and required checks, a hotfix's own gates, any WIRE, flag, ruleset or workflow change, and any publish.

## Order

Behind the delivery promotions. Guard's target PLAN calls it.

## DO evidence

Added `scripts/merge-route.mjs` (pure, no import), `references/merge-route.md` (a guard or a person advises and never executes the merge through this judgement; route eligibility is separate from required reviews and checks) and the link line in `adapter.md`. T1918 to T1920 are GREEN, and their entries left `planned-red.json` and the temporary mirror together. The package lane is GREEN. No Case changed after the PLAN, and no workflow, ruleset, flag or other package was touched.
