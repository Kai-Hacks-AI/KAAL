# C292 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it.

## Liked

The Owner's review named the defect precisely, and the correction stayed one condition in the judge: a missing verdict is a finding of the existing `verdict` rule, with no new rule and no change to the Definition. The PLAN's single Case went from RED to GREEN without being edited in the DO. Because the PLAN named the rule it reused, the review was short.

## Learned

A judge that looks for a value only judges the value it found. The first judge handled a verdict that was wrong and said nothing about a verdict that was missing, and the Cases that were written each named a way a report could be wrong, not the way it could be absent. For every field a judge reads, the Cases should include the absent, null and empty forms. The `--json` absent and null forms were already a `shape` finding, so the gap was the empty verdict, in text and in `--json`.

## Lacked

Nothing new. The Case ids and rule names were clear from the PLAN, and no hand-written list outside Core needed an edit this time, because the DO added no export and no payload file.

## Longed For

A short checklist for judges that reads each input field and asks "what if it is absent, null or empty?", kept beside the Skill script contract so a later judge starts with it. Enforcement of the rules a single report cannot show is still the Engineering check proposed in core/C276, which needs its own PLAN.
