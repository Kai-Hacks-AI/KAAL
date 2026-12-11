# ACT - SHARES CHG9, no shipped file names a retired verb

This retrospective covers [SHARES CHG9](../../../../../../../packages/kaal-shares/02-changes/CHG9/plan.md): the PLAN [#4769](https://github.com/Kai-Hacks-AI/KAAL/pull/4769), the amendment [#4789](https://github.com/Kai-Hacks-AI/KAAL/pull/4789) and the DO [#4785](https://github.com/Kai-Hacks-AI/KAAL/pull/4785). It fixes finding F1 of the rc.0 evaluation: the shipped `references/external-eval.json` still said `kaal-shares check`, a verb retired in CHG4. Nothing here claims anything about `main`, and nothing is published or shipped.

## Liked

- The fix is one line (`check` becomes `verify result`), and the guard is general: REQ21 and TC322 scan every shipped file for a retired verb, so the next retirement cannot leave one behind.
- TC322 and the change Case TC441 were RED at the PLAN for the right reason (only `external-eval.json` named `check`) and GREEN at the DO.
- The CPO's review of the PLAN made TC322 fail closed: it does not swallow read errors and it asserts that the key files were inspected.

## Learned

- Editing a recorded run in place is wrong even when its digest is stale. The CPO rejected it, and amendment #4789 settled the rule: earlier RH1 runs stay untouched, a new state is a separate run with its own identity, and TC310 binds only the latest run by name to the shipped Skill.
- The same SemVer string `0.0.1-rc.0` now names two Skill states, the published one (`d74aef35…`) and the development state after it (`9f484fae…`). Only the digest tells them apart, so run 261210-01 says so explicitly and is not a release evaluation.
- The Skill digest changed again, so the RH1 re-record was needed again (four fresh Sonnet agents, the recorder re-ran every command; all four outcomes observed).

## Lacked

- The rc.1 release PLAN does not exist yet. Version bump, tag, evaluation of the exact rc.1 artifact, the npmjs staging workflow and Confirm are separate, and need the Owner's go.
- PACKAGES Confirm for rc.0 is still outstanding; the CHG5 blocks stay UNKNOWN.

## Handed over

- Promoting takes the CHG9 collector to main. It changes the Skill digest, so it belongs to rc.1 scope. The published rc.0 is unchanged.

## Closed

The Change is closed on the collector when this ACT merges. Shipping, the tag and publication are not authorized here.
