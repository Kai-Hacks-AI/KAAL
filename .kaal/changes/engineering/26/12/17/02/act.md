# ACT - Engineering CHG74: the seven red HOSTS Cases are restated

This retrospective covers [CHG74](../../../../../../../engineering/.kaal/02-changes/CHG74/plan.md): PLAN [#5264](https://github.com/Kai-Hacks-AI/KAAL/pull/5264), PLAN amendment 1 [#5266](https://github.com/Kai-Hacks-AI/KAAL/pull/5266) and DO [#5269](https://github.com/Kai-Hacks-AI/KAAL/pull/5269), all CPO approved and merged on the collector `kaal/engineering/hosts-case-cleanup`.

## Test results

- TC29, TC31 (two tests), TC40 (three tests) and TC635 were red because they pinned a workflow shape that no longer exists. They keep title, id, guid and file and are restated against the current `kaal-hosts.yml`; TC637 (named by amendment 1) points at the new home of `packages-tool.sh`. The 14 tests of the touched files are GREEN.
- Regression detection was shown by mutation for each restated test: renamed OS row, wrong `needs:`, `|| true` after the runner, `continue-on-error`, wrong runner, a stray kaal-tests call, the PR head ref instead of `github.sha`, a `paths:` filter, install and build in the wrong order, a file left under the old path, and an installed script calling the old path. Each turned its test RED.
- The six leftover scripts under `engineering/.kaal/wiring` are removed; no installed workflow or script referenced them.
- Not part of this Change and unchanged: TC4 (CHG3) and TC9 (CHG4) are still red, with the same stale shape. The CPO kept them out of scope.

## Liked

- Amendment 1 found the one Case (TC637) that read the old script path before the DO, so no Case changed unannounced.
- The `KAAL_WORKFLOW_UNDER_TEST` hook lets a Case run against a deliberately broken copy, which made the mutation proof cheap and repeatable.

## Learned

- A Case that guards a transition becomes red when the transition finishes; restating it for the new shape is the right fix, not a waiver.

## Lacked

- TC4 and TC9 still need their own Change.

## Longed For

Promotion by Promoting. Then the CHG75 lanes DO and its ACT.

## Closed

The Change step is closed on its collector `kaal/engineering/hosts-case-cleanup`. Nothing is claimed about `main` before the promotion. No WIRE, publication, ruleset or required-check change is made by it.
