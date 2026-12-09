---
id: CHG30
guid: 0ffc8097-3873-4a0d-ba64-c4fde0c26300
---

# PLAN - the first publication can be authorized and confirmed: the authorization names the source revision, and Confirm knows a first publication

## Why

The first live run of `kaal-publishing.yml` (CHG28) cannot succeed as built, and its Cases did not show it. Two findings from the release-gap assessment ("trial - assess first npmjs release gaps"):

1. **The authorization must contain its own hash.** Stage mode requires `authorization.revision` to equal the dispatched SHA (`GITHUB_SHA`), but the authorization file is committed on main, and the dispatched SHA is the commit that holds it. A commit cannot name itself. TC49 passes because its synthetic input is a string, not a Git history.
2. **Confirm has no rule for a first publication.** A package that was set up on npmjs with a placeholder version `0.0.0-stage` and is published for the first time gets `latest` and `next` both pointing at the release. Today Confirm demands only the named dist-tag and would also let any `latest` pass, and the rule "latest never points at an rc" is only checked while staging. The first release must be accepted for exactly that reason and no other.

## From

1. Stage: `auth.revision == GITHUB_SHA`. Unsatisfiable for a file committed at that revision.
2. Confirm: version, dist-tag and integrity agree; nothing says what a first publication looks like and nothing refuses a wrong `latest`.
3. The authorization, the receipt and the Confirm result live in a workflow run's artifact (kept for days) and nowhere permanent.

## To

1. **The authorization names a source revision, not itself.** Its field `sourceRevision` is a commit of main that holds the package content to be published. The dispatched SHA is a later commit that adds the authorization file. Stage mode (`# guard-begin` block) requires, before any registry action: `sourceRevision` is a 40-character SHA; it is an ancestor of the dispatched SHA (main descends from it); and the package folder at the dispatched SHA is identical to the package folder at `sourceRevision`, apart from `14-operations/releases/`. A package that changed after the source revision is refused: the authorization authorized other content. The old field `revision` is replaced; it is not kept beside the new one.
2. **The receipt keeps both.** `sourceRevision` (equal to the authorization's) and `dispatchedRevision` (`GITHUB_SHA` of the staging run). Confirm's equality check lists `sourceRevision` in place of `revision`. `dispatchedRevision` is evidence, not compared.
3. **First publication is declared, not inferred.** The authorization may say `firstPublication: true`; the receipt keeps it; Confirm requires receipt and authorization to agree on it (absent means false). Confirm's registry judgement moves into a marked block (`# registry-judge-begin` to `# registry-judge-end`) so a Case can run it on a canned registry answer.
4. **The registry judgement (Confirm).** Besides today's checks (version on the registry, integrity equal, the named dist-tag points at the version): (a) when `firstPublication` is not true, a prerelease version that `latest` points at is FAIL; (b) when it is true, the registry may hold no version other than `0.0.0-stage` and the release, otherwise FAIL (the claim was false), and `latest` and the named dist-tag both pointing at the release are accepted. Reading the version list is one more registry call, marked STOPGAP as the others are; TC49's count of marked calls changes from 2 to 3 and its assertion is updated narrowly, nothing else of TC49.
5. **Permanent evidence lives in the package, merged by pull request after Confirm.** `packages/<name>/14-operations/releases/<version>/` holds `authorization.json` (committed before staging, which is the file the dispatch names), then `receipt.json` and `confirm.json` (the Confirm result), added by a pull request after a PASS. This Change only moves where the workflow expects the authorization (its path under that folder) and states the layout; it does not write release evidence. The layout is a need to PACKAGES (BLK1), who own the package layout; nothing here edits PACKAGES' files.
6. **Changes the workflow source and its Cases only.** The WIRE that replaces `.github/workflows/kaal-publishing.yml` is the Owner's own go on the exact pull request. No ruleset, no npmjs setting, no first run: those stay separate Owner decisions, and the first run stays blocked until this Change is on main and installed.

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-release-evidence-folder.md) | The package layout names `14-operations/releases/<version>/` for the authorization, receipt and Confirm evidence of a release, kept in the repository and not shipped. | PACKAGES |

## Because

A first release is the one that cannot be tried twice. The guard must be satisfiable by a real history, and Confirm must tell a legitimate first publication from a wrong `latest`.

## Cases

[TC601](gaps/GAP1-authorization-names-the-source-revision.case.test.ts) verifies [GAP1](gaps/GAP1-authorization-names-the-source-revision.md) and [TC602](gaps/GAP2-confirm-knows-a-first-publication.case.test.ts) verifies [GAP2](gaps/GAP2-confirm-knows-a-first-publication.md). Both RED today. TC601 runs the guard block in a real Git repository, which TC49 did not.

## Out of scope

The WIRE, the npmjs trusted-publisher entry, the first run, release evidence itself, the PACKAGES layout, and the HOSTS/PACKAGES layering of the npm calls.
