# guard/C225 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it. It closes C225 in its collector. What `main` teaches after the promotion is not claimed here.

## Liked

Release's finding named the exact symptom, so the cause took one read of `lib/github.mjs` and a regex check: the declared form refused every quoted `${`, meant for GitHub expressions, and the retired workflow was credited only because it wrote `"$BASE_REF"`. The CPO's condition, to show that removing a legacy workflow no longer fails Guard without weakening verification, was answered by a before and after run of `kaal-guard verify --github` on trees with the legacy workflows removed, not by a new concept. Core's ids came back in a minute.

## Learned

- The fix was one refusal narrowed from `${` to `${{`; nothing is credited on identity, name or successor, and the step must still be one line with no operator, so its exit status is still Guard's.
- A swap WIRE is judged by Guard twice: by the acceptance Cases (guard/C213) and by verify's declared form (guard/C225). Both read what is installed, so a WIRE that removes a workflow should be checked with `kaal-guard verify --github` on the tree without it before it is raised.
- With `promotion-source.yml`, `change-isolation.yml` and `lineage-synchronization.yml` all removed, verify passes: checks 1 and 2 are covered by the same fix.

## Lacked

A step in the WIRE checklist that runs `verify --github` on the post-WIRE tree. The declared form is documented in the README and requirements, but nothing told the WIRE author that a quoted `${VAR...}` was refused.

## Longed For

The post-2-December Guard target: folders declare what is guarded and Guard walks them, so verify reads declarations, not a regex over workflow lines.

## Closed

guard/D23 and guard/T1906 are GREEN in the collector. The refusal of GitHub expressions and shell operators is unchanged. WIRE #3307 stays held until this reaches main through the promotion. No WIRE, ruleset, retirement or publication was done or implied.
