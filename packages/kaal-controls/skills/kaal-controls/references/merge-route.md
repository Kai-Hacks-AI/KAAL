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

## Adopting it

The sequence of a consumer has three activities: read the facts of the change, judge them with `judgeMergeRoute`, and act on the verdict. They are activities, not controls. Three controls guard that sequence.

- **Complete facts** (preventive). Risk: a verdict on partial facts, such as a route that was not read being taken for no route. An incomplete read is UNKNOWN, never an empty list of facts. Evidence: the `complete` fact handed to the judge, with what was read. Verdict: UNKNOWN when it is not exactly true, and UNKNOWN allows nothing.
- **Route gate** (preventive, before the merge). Risk: a direct merge of a kind that may not merge directly. Evidence: the kind, the route asked for and the policy. Verdict: PASS, FAIL with `direct-merge-not-allowed`, or UNKNOWN. The act is to hold the merge on FAIL or UNKNOWN.
- **Route audit** (detective, after the merge). Risk: a direct merge that got past the gate, by a path the gate does not see. Evidence: the kind and the route a merged change really took, read from what happened and not from what was asked. Verdict: the same three. A FAIL is reported, never undone.

The facts handed over, the verdict and the route taken join the three, so that a later reader can tell whether the route followed the verdict. The verdict is advice, and the consumer acts on it.

The judge and this guidance belong to the library. The consumer owns the policy (the kinds that may merge directly) and owns reading the facts, the wiring and the acting. The mechanics of a platform come through the hosting layer, as for every actor, and never into the judge.

A direct route that the policy allows is compliant, and it is not a finding merely because it is allowed. A direct merge in the past stays as audit evidence and is never edited. Routing is adopted on its own. Ratchet is an independent strategy that a consumer may compose with Routing when the consumer identifies routing noncompliance that can be reduced; this guidance does not require it.
