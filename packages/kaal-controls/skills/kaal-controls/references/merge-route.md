# The merge route

A change reaches its target by one of two routes. Through auto-merge it waits for every required check and review, so it cannot skip one. Directly, someone or something merges it now, which skips the wait. Auto-merge is the default for every kind of change. A direct merge is the exception, allowed only for the kinds of change that you name.

`judgeMergeRoute({ complete, kind, route, policy })` in `scripts/merge-route.mjs` says which routes a change may take, and whether the route taken or asked for is one of them. It is pure: it reads nothing, merges nothing and blocks nothing. Its verdict is advice that the caller acts on: a guard or a person advises and never executes the merge through this judgement.

## Inputs

- `kind`: the kind of the change, a non-empty string of your own, compared exactly.
- `policy`: `{ direct: [<kind>, ...] }`. The setup supplies the kinds that may merge directly, because the library knows no kind. An empty list allows no direct merge.
- `route`: `auto` or `direct`, the route taken or asked for. Leave it out to ask only which routes are allowed.
- `complete`: true only when everything handed over was read. Anything else gives UNKNOWN.

## Answers

`allowed` lists `['auto']`, or `['auto', 'direct']` for a kind in the policy. With no route, or with `auto`, the verdict is PASS. With `direct` the verdict is PASS for a kind in the policy and FAIL for any other, with the finding `direct-merge-not-allowed`: a change merged without auto-merge. An incomplete run, an unreadable kind, route or policy give UNKNOWN with the cause, and UNKNOWN allows nothing: it is never read as allowed, and never as a failure either.

Who may merge, which reviews are needed and which checks are required are other judgements. This one only says which route a kind of change may take.
