# ACT - Engineering CHG37: the confirm path of the publishing workflow runs

This retrospective covers [CHG37](../../../../../../../engineering/.kaal/02-changes/CHG37/plan.md): PLAN [#4697](https://github.com/Kai-Hacks-AI/KAAL/pull/4697), amendments [#4703](https://github.com/Kai-Hacks-AI/KAAL/pull/4703) and [#4706](https://github.com/Kai-Hacks-AI/KAAL/pull/4706), and DO [#4710](https://github.com/Kai-Hacks-AI/KAAL/pull/4710). The confirm job of `kaal-publishing.yml` now installs the PACKAGES tool dependencies before Confirm (the live Confirm of HOSTS rc.1, run 48549115582, ended ERROR for want of it), reads the dist-tags as npm gives them, and applies the `latest` policy from 0.0.1 as the Owner decided: a prerelease below 0.0.1 is no finding. TC614 and TC615 run the real confirm steps against HOSTS' fake registry: RED with the live error before the DO, GREEN after; with the CHG28, CHG30, CHG32, CHG36 and workflow Cases, 66 of 66. `.github/workflows/kaal-publishing.yml` is unchanged: its WIRE and the redispatch of Confirm need the Owner's own go.

## Liked

- The Cases reproduced the live ERROR exactly, without GitHub Actions or npmjs, and the fix turned them GREEN.
- Running the real path found two further things before any redispatch: a fake that hid the `latest` defect, and the publisher declaration that PACKAGES can never match.

## Learned

- CHG30's Cases cut the step markers and stubbed the tool at `PACKAGES_TOOL_SH`, and its fake npm answered the tags under a key npm never gives. CHG36 fixed only the guard. A fake must reproduce the observed external contract, not the implementation's assumptions.
- A harness that runs the job in this process must not block the event loop that serves the fake registry: the child process is asynchronous.

## Lacked

- BLK1: a read of the registry's provenance (repository, workflow, commit); without it Confirm cannot PASS, only UNKNOWN.
- BLK2: PACKAGES compares the declared trusted publisher with the registry's `{id, oidcConfigId}` by equality, so the descriptive rc.1 authorization reports FAIL. Which side changes is for PACKAGES and the Owner; the CPO recommends keeping the authorization descriptive.

## Longed For

The step harness and the static gate proposed in the CTO response, and a check that fakes are validated against real observations (a harvest for TESTS).

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. The WIRE of `.github/workflows/kaal-publishing.yml` and the redispatch of Confirm for HOSTS 0.0.1-rc.1 are the Owner's separate decisions; BLK1 and BLK2 stay open.
