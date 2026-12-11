# ACT - GUIDES CHG15, the published SHARES and the rc.0 readiness

This retrospective closes the dependency migration of CHG15 for `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4722](https://github.com/Kai-Hacks-AI/KAAL/pull/4722) and the DO [#4734](https://github.com/Kai-Hacks-AI/KAAL/pull/4734) (approved for the dependency migration part only), and the SYNC [#4792](https://github.com/Kai-Hacks-AI/KAAL/pull/4792). It does not close rc.0 readiness: the eval run, `verify self` on the packed artifact and the release record remain open. Nothing is published, wired or configured.

## Liked

Splitting what blocks the DO from what blocks the publication (the CPO's correction to the first draft) let the migration go ahead the same day, on an actual resolution from npmjs and not on a listing. Removing the vendored tarball made the strict compilation use the published SHARES types, which let CHG8 and the self-check Test Cases rely on `interpretRun` and the evidence input without a local declaration file.

## Learned

A SYNC that deletes a file another Change had just modified is a real conflict: CHG8 had added the evidence input to the local declarations while CHG15 removed them. The right answer was the removal, and the published types had to be enough, which strict `tsc` showed they were. Version and integrity of the published dependency are pinned in `package.json` and the lockfile; the CPO asks that they are maintained on any future adoption.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| The GUIDES eval has run on the packed rc.0 artifact | open | the Owner's choice of evaluator and go; a run in the open eval DO on `eval/guides` with the digests re-pinned to the rc.0 artifact (CHG16); the release Test Case |
| `kaal-guides verify self` passes on the packed rc.0 artifact | open | the release Test Case (RELEASES CHG2) at `02-releases/0/0/1/rc.0/` |
| The release record, the Owner's `authorization.json` and the manual first publication | open | the release PR, with `"private": true` removed there under the Owner's publication go; CHG11's runbook |
| The `npm-response.txt` name | open | confirm with PACKAGES and RELEASES |

## Longed For

Promotion of this collector, then the release record and Kai's go.
