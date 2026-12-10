# ACT - Engineering CHG27: the KAAL hosts workflow judges the merge result, in a pull request and in the merge queue

This retrospective covers [CHG27](../../../../../../../engineering/.kaal/02-changes/CHG27/plan.md): PLAN [#4470](https://github.com/Kai-Hacks-AI/KAAL/pull/4470) with amendment [#4516](https://github.com/Kai-Hacks-AI/KAAL/pull/4516), and DO [#4513](https://github.com/Kai-Hacks-AI/KAAL/pull/4513). The source `engineering/.kaal/wiring/workflows/kaal-hosts.yml` now identifies by the verified merge result (a pull request: the merge against its first parent; a merge group: main's base against the verified revision, so every entry up to and including its own), states `scope`, `submitted`, `verified` and `base` in its decision, triggers also on `merge_group`, checks out `github.sha` in every row, fails the identify row when `git diff` itself fails, and chooses `HOSTS_TARGET_NPMJS: fake` beside the GitHub target on the three source rows.

## Liked

- The CPO's questions made the PLAN better each round: the three-dot diff and the merge-result diff are not equivalent, a merge group is not a pull request, and the evidence must keep the submitted head apart from the verified revision.
- TC48 shows the differences on a synthetic repository, including a queue of three entries, instead of arguing them.
- The failed-diff case was found in review, and became a Case before the fix.

## Learned

- The first PLAN (a three-dot diff) treated "where the branch started" as the base. Kai's point was the root: verify against what main is now. The same cause explained the GUIDES finding on SYNCs (a base artifact taken from the old branch tip), which is a separate Change.
- `... | grep || true` hides a failure. A decision must never be taken from the absence of an error; only the filter may answer "none".
- A Case change in a DO needs the narrow PLAN amendment first. It was needed twice here, and both times the amendment travelled as its own pull request.

## Lacked

- No live run: the `merge_group` trigger, the merge-result checkout and the decision fields execute only once the workflow is installed.
- Two queued entries have not been observed live. The queue builds one entry at a time today (`max_entries_to_build` 1); the synthetic Case holds for any size, and the live observation is recorded after the WIRE.
- `prepare hosts` is still not required on main or on the collectors; that ruleset step comes after the WIRE.

## Longed For

One generic rule for every consumed supplier in `standard.md`: what a pull request is judged against is what main is now, and what it brings is the verified revision.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed. Installing the workflow is a WIRE and needs the Owner's own go on the exact pull request.
