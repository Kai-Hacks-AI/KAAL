# ACT - Engineering CHG40: node_modules is ignored as a name

This retrospective covers [CHG40](../../../../../../../engineering/.kaal/02-changes/CHG40/plan.md): PLAN [#4756](https://github.com/Kai-Hacks-AI/KAAL/pull/4756) and DO [#4758](https://github.com/Kai-Hacks-AI/KAAL/pull/4758). `.gitignore` now lists `node_modules` without the trailing slash, so one pattern covers directories and symlinks at every depth. TC623 uses real Git in a temporary repository that carries the repository's own `.gitignore`: a `node_modules` directory and a `node_modules` symlink, at the top and in a nested package, stay out of `git add -A`, and the sources stay tracked. It went from RED (the nested symlink was staged) to three of three GREEN. Nothing was moved or removed.

## Liked

- The cause was treated, not the PRs: the Owner's pattern, shown with the real tool instead of by reading the file.

## Learned

- `node_modules/` matches directories only; a symlink to a dependency folder is an ordinary file for Git and is staged by `git add -A`. It was corrected PR by PR twice in one review round before the pattern was looked at.

## Lacked

- A gate that refuses a tracked `node_modules` path on a branch that already carries one. The pattern prevents new ones; branches that already hold a symlink need a one-time correction. A gate would be a separate Change and needs separate Owner approval.

## Longed For

Nothing further in this Change.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion.
