# ACT - Engineering CHG57: dependency updates follow scope, with one Dependabot source

This retrospective covers [CHG57](../../../../../../../engineering/.kaal/02-changes/CHG57/plan.md): PLAN [#5043](https://github.com/Kai-Hacks-AI/KAAL/pull/5043) and DO [#5050](https://github.com/Kai-Hacks-AI/KAAL/pull/5050). The old Dependabot file listed six npm folders by hand and missed `hosts`, `changes` and `plans`. The new source, `engineering/13-source/github/config/dependabot.yml`, has exactly one npm update over `directories: ["/packages/*"]`, so a new package is covered without editing it. It uses `versioning-strategy: increase` (Kai, because packages pin direct dependencies exactly), runs weekly, ignores `@kaihacksai/kaal-*`, groups its pull requests, has no `target-branch`, and has no `github-actions` entry (Kai: leave Actions out for now). TC662 and TC663 are GREEN 3/3. Nothing is installed.

## Liked

- Kai's questions turned a list into a rule: coverage follows the folders, not a file someone must remember.
- Change first: the source is reviewed and tested before anything touches `.github/`.

## Learned

- A `github-actions` entry at `/` would edit live workflows from `dependabot/...` branches, which the `.github` route (`any -> wire/* -> main`) refuses and which would break byte identity with the workflow sources. That is why Actions stay out.
- Once package routes are wired (CHG54), Dependabot npm pull requests into main are refused too unless their branches are admitted; that belongs to the CHG54 WIRE step.

## Lacked

- No real Dependabot run has been observed: the file is not at `.github/dependabot.yml`, and whether `directories` with a wildcard behaves as expected is shown only by a run. The CPO names both the live witness and branch admission as outstanding.

## Longed For

After promotion, one WIRE (Kai's own go on that exact PR) installs the source as `.github/dependabot.yml` and moves the old file to `legacy/dependabot/dependabot.yml`; the old WIRE #4408 is closed only once that replacement is open. Then the first Dependabot run is the witness. Later, the same pattern for Actions if Kai wants it.

## Closed

The Change is closed on its collector `kaal/engineering/dependabot`. Nothing is claimed about `main` before the promotion.
