---
id: CHG52
guid: 6c36379f-0d8f-47ba-8593-fed3132a756c
---

# PLAN - Engineering's first Git hook: pre-push asks TESTS through the declared entry

## Why

Nothing is wired locally today: the hooks were set to zero on 12-08 and the old ones went to `legacy/githooks` (kept visible, not active). Kai asked for hooks to return in the shape the workflows already have: Engineering owns the source, one WIRE puts it in its installed folder, the content only calls the capability commands the CI rows call, no logic of its own. This PLAN starts small, with ONE hook type.

## From

No Git hook of the new approach exists. A change reaches the remote without the station that costs least having asked TESTS.

## To

1. **Source (Engineering):** `engineering/13-source/githooks/pre-push`, an executable script. It lists the paths changed against the merge base with `origin/main`, names the affected packages with the same `engineering/.kaal/ci/affected-packages.mjs` the CI rows use, resolves the TESTS entry with `tests-bin.sh` (CHG51), and runs `kaal-tests verify packages/<name>` for each affected package. It holds no other logic: it judges nothing, it passes the exit status on.
2. **The hook never turns a doubt into a pass:** exit 0 only when every package verification exits 0. A failing verification blocks (exit 1). An UNKNOWN anywhere (the entry cannot be resolved, a verification exits 2 or 3, the changed paths cannot be read) blocks with exit 2 and a line that says UNKNOWN. A push with no affected package passes and says so.
3. **Same commands as CI:** no command exists in the hook that a CI row does not run; it calls TESTS only through the entry of CHG51 (workflow standard item 12 holds for hooks too).

## Because

A hook is the cheapest station of the same check: the sooner TESTS has spoken, the sooner a change is right. Holding it to the CI commands keeps one meaning of "passes", and the UNKNOWN rule keeps a missing tool from reading as green.

## Needs (stated, not solved here)

- **Wiring:** one WIRE copies the hook byte-identical from main into `.githooks/pre-push`, with Kai's own go on the exact PR, once the CHG51 WIRE has made `tests-bin.sh` available under `.github/scripts/`. The folder `.githooks/` needs its own route (`any -> wire/* -> main`), which is a route configuration change and needs Kai's go; this PLAN configures none.
- **Activation in a clone:** hooks are local. Turning them on (`core.hooksPath` set to `.githooks`) is a separate step, likely BOOTS `kaal init` or one line of Git configuration; BOOTS owns the answer. Not solved here.
- **Scheduled work:** a cron is a workflow with an `on: schedule` trigger, so it lives with the workflows, not here.

## Test Cases

[TC646](gaps/GAP1-pre-push-never-turns-a-doubt-into-a-pass.case.test.ts) verifies [GAP1](gaps/GAP1-pre-push-never-turns-a-doubt-into-a-pass.md), RED today (no hook). It runs the real hook in a temporary Git repository holding a main branch, a feature branch with a changed package file, the real `tests-bin.sh` and `affected-packages.mjs`, and a stub TESTS entry whose exit status the Case chooses: 0 passes the push, 1 blocks it, 2 and 3 block it as UNKNOWN, a missing entry blocks it as UNKNOWN, and a push that touches no package passes.

[TC647](gaps/GAP2-pre-push-holds-no-logic-of-its-own.case.test.ts) verifies [GAP2](gaps/GAP2-pre-push-holds-no-logic-of-its-own.md), RED today: the hook source reaches TESTS only through `tests-bin.sh`, names no package source path, and holds none of the commands that would make its own verdict (a test runner invoked directly).

## Out of scope

Any WIRE, route or ruleset, the activation in a clone, any other hook type (commit-msg, pre-commit, post-merge), a hook that runs capabilities other than TESTS, and the retirement of `legacy/githooks`.
