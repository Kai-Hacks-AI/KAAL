# C278 ACT: retrospective (4L)

Written by the agent that carried the Change. The PLAN (#3585), the DO (#3590) and this ACT are the whole Change; #3584, the same PLAN opened a few minutes earlier from another thread, was closed unmerged.

## Liked

- The Owner reviewed each diagram on its own: PDCA was accepted as rendered, then Hotfix, WIRE and the Promotion overview were reshaped one decision at a time. Keeping the four diagrams separate (PDCA, Hotfixing, Wiring, Promotion) made each decision small.
- Generators that read colours and type from `@kaihacksai/khai-cvi` at build time reproduce all four SVGs byte for byte, so the DO could move the drafts unchanged and say so.
- Cases that judge relationships within a tolerance (a lateral arrow meets its box's upper inner corner, the return arrow runs parallel, the legend is centred) survived three redraws; the same Cases failed the superseded designs, so the red PLAN evidence stayed meaningful.

## Learned

- **Two threads can open the same Change.** #3584 and #3585 carried the same C278 from two threads. The collector and the id were free for both, and only a coordinator message separated them. Look for an open PR on the collector before opening the PLAN.
- **A reviewed-and-approved PR is still blocked by unresolved review threads.** #3585 had every required check green and the CPO's approval, yet auto-merge waited because the ruleset requires every review thread resolved. The threads the pushes had already addressed were resolved by the author and the PR merged at once.
- **Check the picture before sending it.** The first renders sent for the Owner's visual inspection were cropped by the viewport, and one retry produced a broken image. Render at the SVG's intrinsic size and open the image before posting it.
- **A Case that pins coordinates pins incidental detail.** T2058 and T2061 first asserted exact positions; the CPO asked for relationships instead (RIGID). They were rewritten in the PLAN, before the DO.
- **A merged PR's branch is deleted.** Pushing the DO under the branch name of the merged PLAN with `--force-with-lease` was rejected as stale because the remote ref no longer existed; a plain push was right.
- **Each concern in its own diagram.** Promotion belongs in no path diagram, and validation at entry into a target branch belongs in the mapping and not in the content diagram, which still needs the mapping to carry it.

## Lacked

- A judge that the README keeps every section, each asset once and the sections in order across collectors. The CPO set it as an integration acceptance criterion for the SYNCs of the A105, A106 and A107 collectors; nothing runs it.
- A record of the two validation gates and of RUBICON as facts (control mapping, finding 1): today RUBICON is a rule without a record, and a PLAN or DO PR into a collector after its ACT is not caught.

## Longed For

- A content verdict for the second gate at rest, placed where Validate is and not on the ACT PR (`hold Act` and the "finished" half of `demand Act` judge quality at ACT): Release's and Controls' to plan, from `mapping.json`.
- A decision on the open question the mapping leaves, whether a hotfix needs any Learning, and on how Collecting, Hotfixing and Wiring sit as branch classes of Integrating beside the Promotion overview.
