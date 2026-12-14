---
name: kaal-releases
description: Check that a delivery travels the route its paths declare, and split a mixed delivery. Use before opening or reshaping a pull request that touches a folder with a release.conf, for example .github.
license: MIT
---

# KAAL RELEASES

A folder declares the route its content ships on in `<folder>/.kaal/config/release.conf`: one line of branch steps ending at `main`, for example `any -> wire/* -> main`. The nearest config above a path wins, and a path with no config is ungoverned. Configs are read from a checkout of `main`, never from the delivery you are judging.

## Check a delivery

Run it with the source branch, the target branch and the changed paths, against a checkout of `main`:

`kaal-releases route --root <main-checkout> --from <branch> --into <branch> [--sync] <path>...`

The last line is a `kaal-shares/result@1` and the exit code follows the SHARES contract (`kaal-shares help`).

- PASS (0): every path fits its route or is ungoverned.
- FAIL (1): each refused path is listed with the reason, either that the branches are not a hop of its route or that a reserved step does not belong to it. Split the delivery as below.
- UNKNOWN (2): a config cannot be read, a nested config weakens its ancestor, a config sits behind a symlink, or no path was given. Not a pass: fix the config or the input and run it again.
- ERROR (3): the command was misused.

Every step a route names besides `any` and `main` (for example `wire/*`) is reserved for the paths whose route includes it, going in and going out. An ungoverned path cannot ride a reserved step either.

## Split a mixed delivery

A mixed delivery carries paths with different routes, for example `.github/` and `packages/` in one pull request.

1. Run `route` on the delivery and note every refused path.
2. Make one delivery per route. Move each refused path onto the branch its route names (for `.github/`, a `wire/*` branch, then `main`) and keep the rest where it was.
3. Run `route` on each resulting delivery, with its own `--from` and `--into`, until all of them PASS.
4. If the route itself must change, ship the config change first, as a delivery of its own on the old route. The new rule applies once it is on `main`.

Do not edit a config in the delivery that needs it, and do not point a config at a file outside the checkout. This Skill never ships, tags or publishes anything.

## A SYNC route

A config may hold several routes, one per line: shipping routes end at `main` (`any -> wire/* -> main`), SYNC routes start at `main` (`main -> kaal/**`). A delivery fits when its hop is in any route of its path's config. Pass `--sync` only when you established from Git that the head is main's tip merged into the collector and nothing else: the source then counts as `main`, the result says `sync: true`, and it never falls back to a shipping route. `--sync` is not an authorization, and the command does not judge content: whether the SYNC is faithful is CHANGES' standard. A SYNC lands as a merge commit. The destination of a SYNC route is not reserved.

## Name the next release version

`kaal-releases next --root <package>`

Reads the `version` fields of the release records under `<package>/02-releases`, wherever they sit, and names the legal next versions in `detail.next` (after a prerelease: its next prerelease and its stable version; after a stable version: the next patch, minor and major, each as `rc.0`). PASS (0) names candidates. UNKNOWN (2) means no record exists, the inventory is incomplete (an unlistable folder, an unreadable record, a symlink) or a version cannot be read: ask the Owner, and never guess a first version. A missing `--root` is ERROR (3). The Owner chooses; the command stamps nothing.

## Tell where a release stands

`kaal-releases status --root <package> --report <file>`

A release's state is derived, never declared, from the observed results of the Cases that verify it: Cases beside the Release object whose frontmatter says `verifies: [<release guid>]` and `role: tag`, `referenced` or `outstanding`. The report is a supplied Observer report (`kaal-tests/observer@1`); the command runs nothing and needs no TESTS. States: `not-started`, `open`, `ready`, `closed` (permanent; a proven tag closes even when work evidence is missing, which is a finding: `outstanding-work` or `work-evidence-missing`) and `unknown`. PASS (0) when every release has a known state, UNKNOWN (2) otherwise, ERROR (3) on misuse. Releases are found by frontmatter and the guid is the reference, not the `REL<n>` id.

## Check one Release Case

`kaal-releases check tag --root <package> --release <guid> --tags <file>` (tag list `{ complete, tags: [{ name, commit, onMain, releases: [{ guid, version }] }] }`: the tag must be on main and its commit must hold this Release object with this guid and version), `kaal-releases check referenced --root <package> --release <guid>` (a Change with frontmatter `kind: change` and `release: <guid>`), `kaal-releases check outstanding --root <package> --release <guid> --report <file>` (every referencing Change has verifying Cases that succeeded). PASS for GREEN, FAIL for RED, UNKNOWN for missing evidence; files only.

## Where a config may sit

A config is `<folder>/.kaal/config/release.conf`, also for a folder below a `.kaal` folder (for example `.kaal/changes/<capability>/` for the retrospective files of a capability); real directories are walked, a symlinked folder is never followed. An explicit `--sync` is judged against SYNC routes only and is not subject to the reserved steps of shipping routes (its target collector is not refused for the paths main brings); an empty path list is still UNKNOWN.

## One delivery, one complete route

Paths whose nearest configs carry different complete routes cannot share a delivery, even where one hop coincides: `route` answers FAIL `DELIVERY_MIXED_ROUTES` naming the paths; split the delivery, one per route. Routes are compared as a set of lines with their steps in order, so a different line order is the same route. A SYNC is outside this rule.

## The first route config of a folder

An added `<folder>/.kaal/config/release.conf` that is not on main and that no config governs fits `wire/* -> main` (the only exception to a reserved step), and its routes then govern the folder. An existing config governs its own file by its own routes; another path of the folder is not exempt; an ancestor-governed folder is judged by that ancestor.
