# ACT - Engineering CHG58: a hint on touch for outdated dependencies and old action pins

This retrospective covers [CHG58](../../../../../../../engineering/.kaal/02-changes/CHG58/plan.md): PLAN [#5044](https://github.com/Kai-Hacks-AI/KAAL/pull/5044), amendment 2 [#5060](https://github.com/Kai-Hacks-AI/KAAL/pull/5060) and DO [#5051](https://github.com/Kai-Hacks-AI/KAAL/pull/5051). `engineering/13-source/github/scripts/outdated-hint.sh <root> <changed-paths-file>` prints, for each touched package, `hint: <name>: <dep> <installed> -> <latest>` for a newer registry release, and `up to date (<n> dependencies checked)` only when every dependency answered. For each touched workflow or action source it proves that the version comment resolves to the pinned commit before comparing with the latest release. Anything that cannot be established is `UNKNOWN (<why>)`, never green, and the exit status is 0 except for a usage error. Nothing is installed.

## Test results

- TC664 to TC667 (original, 17 tests) GREEN 17/17.
- Amendment 2, requested by the CPO: TC672 (semantic version order, 3 tests) and TC673 (an operational failure is UNKNOWN and exit 0, 3 tests) were RED against the first DO (4 of 6 tests failed; two passed by chance) and are GREEN 6/6 with the fix. All six are recorded here as the CPO asked; the whole CHG58 set is 23/23.
- Regression: the CHG33, CHG45, CHG46 and CHG51 script Cases stayed GREEN (26/26) with the first DO.

## Registry latency (CPO: observe before generalizing)

One `npm view <dep> version --json` took 0.3 s to 1.6 s from the cloud runner (typescript 1.6 s cold, sigstore 0.3 s). Dependencies are asked one by one, so a package with five dependencies adds about 2 to 8 s to a row. That is acceptable for a hint on touch; it is not measured on a GitHub-hosted runner under load, and a scheduled sweep of every package would be a different cost.

## Liked

- The CPO's review found two real defects: prerelease identifiers compared as text (`rc.10` before `rc.2`) and a non-zero exit when the reader cannot run. Both are now Cases, not remarks.
- Stubbing `npm` and `gh` kept the behaviour real and the environment fake.

## Learned

- A Case added in a DO needs a narrow PLAN amendment first, even when the CPO's review asks for the Case; amendment 2 went first and the DO followed.
- A script whose point is advisory must catch its own failures: missing `node` and a crash inside the reader both print UNKNOWN and exit 0.

## Lacked

- No workflow row calls the script yet, so its summary lines are not shown on a pull request. `npm audit` is not covered.
- Latency is observed on one runner only.

## Longed For

After promotion, a row that calls the script, advisory only: its step must not fail the job on the script's output, and it is not made a required check (CPO). That is its own Change and WIRE with Kai's go. Later, PACKAGES may take over the npm part.

## Closed

The Change is closed on its collector `kaal/engineering/outdated-hint`. Nothing is claimed about `main` before the promotion.
