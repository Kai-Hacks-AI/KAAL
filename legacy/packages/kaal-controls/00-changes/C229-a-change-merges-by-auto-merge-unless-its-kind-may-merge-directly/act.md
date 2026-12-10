# C229 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it. It closes C229 in the collector. The Change's own `planned-red.json` is empty, as the ACT requires. What `main` teaches can only be recorded after the promotion, and is not claimed here.

## Liked

The setup-agnostic shape came easily once the policy was input: the library names no kind, so a hotfix is the setup's word and `judgeMergeRoute` stays a ten-line pure judgement. One function answers both questions the callers have (which routes are allowed before a merge, and was the route taken one of them after it), and the Case that ties them together is the same table. The CPO's wording note (advice, never executing a merge) cost one sentence because the function already merged nothing.

## Learned

Completeness is the first input, not the last: `complete` as an explicit `true` made every UNKNOWN path one line, and the Case for it also had to hold that UNKNOWN wins over a failing direct route, or an unread fact would look like a refusal. A Skill reference that must stay setup-agnostic needs its own Case: the first draft of the reference said "you supply the kinds" and the wording check caught that it did not say the setup does.

## Lacked

Nothing calls it yet. Guard's `ask` gathers the facts and wraps the call, and the policy lives in a `guard.json` that is not on `main`. The judgement also says nothing about who may merge, reviews or required checks; those stay other judgements, and a caller that conflates route eligibility with them will read a PASS as permission to merge.

## Longed For

The route observed rather than asked: a detective control that reports, per merged change, which route it took, from the platform's own record, so the FAIL has an evidence trail. A policy file whose kinds Guard and Release read from one place.
