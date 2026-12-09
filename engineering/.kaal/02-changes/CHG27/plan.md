---
id: CHG27
guid: 951d31d2-ad7e-405c-bc2d-97ba91bd5de0
---

# PLAN - The identify row of KAAL hosts judges what the pull request changed, not how far its branch is behind

## Why

Promoting, 12-08: `identify hosts change` compares the base tip with the pull request head by a two-dot diff. A branch that is behind main (every collector, after HOSTS landed) therefore reads as "HOSTS changed" because main's new HOSTS files are missing from it, `prepare hosts` runs and fails with ENOENT on `packages/kaal-hosts/package.json`, and the workflow is red on pull requests that have nothing to do with HOSTS (PACKAGES CHG22 promotion #4468, and the coming CHG23, CHG24, SHARES CHG4 and GUIDES ones). `identify guides change` already compares from the merge base.

## From

`engineering/.kaal/wiring/workflows/kaal-hosts.yml`: `git diff --name-only "$BASE_SHA" "$HEAD_SHA"` (two-dot).

## To

1. The identify job lists what the pull request changes, as item 13 defines it for each event (the three-dot form first written here is superseded by item 13). The checkout already has the full history. Everything else of the decision (the files, the Changes carried, the rows and the summary) stays as it is.
2. **The workflow also runs in the merge queue** (Kai's go 12-08 to require `prepare hosts`, which makes this necessary): main's ruleset has a merge queue and required checks, and a required check that the queue's \`merge_group\` run never reports leaves every entry waiting. \`kaal-hosts.yml\` therefore also triggers on \`merge_group\` (\`types: [checks_requested]\`, as \`codeql.yml\` does), and the base and head of the identify job and of every row are taken from the pull request or, in the queue, from the merge group (\`github.event.merge_group.base_sha\` and \`head_sha\`), by one workflow-level value each, so that no row names a pull request field. The identify job in the queue decides from the same three-dot diff, so a merge group that carries no HOSTS change skips every row as a pull request does.
3. **Every row verifies the merge result, not the bare head.** Today each row checks out `github.event.pull_request.head.sha`, so a branch is verified against how it started, not against what main is now, and a result that was true for the old base can be pushed into a main that has moved. Every checkout (identify, prepare, verify, planned and the OS rows) therefore uses `github.sha`: for a pull request that is GitHub's merge of the head onto the current base, in the merge queue it is the merge group commit (the queue entry on top of main plus the entries ahead). The head SHA stays as the evidence value of what the author pushed (reports, `GITHUB_SHA_HEAD`), next to the SHA that was actually verified, and the identify job reads the change as the diff of the checked-out merge result against its first parent, which is the same file list as the three-dot diff of item 1 taken against the current base. The merge queue stays the final gate. A pull request that does not merge cleanly gets no merge ref and no run, which is the right answer.
4. TC48 asserts items 1 to 3: it runs the identify block on a synthetic repository in which the base has moved ahead with a HOSTS file the head does not have (a pull request that touches nothing of HOSTS is "no HOSTS change", one that does lists exactly its own files), and it reads the workflow source for the merge_group trigger, for the absence of pull request fields in the rows, and for every checkout using `github.sha` and no checkout naming the head SHA.
5. The installing WIRE is the Owner's own go on the exact pull request. This is a machine change, so it travels alone in its own pull request; nothing in `.github` is changed by this Change.

13. **Identification scope, stated for each event, because the two diffs are not equivalent (CPO review on #4470).** The identify job reads the verified revision `HEAD` of the checkout (item 3) and decides as follows. The submitted head SHA is never used for the decision.
    - **Pull request:** the files of `git diff --name-only HEAD^1 HEAD`, the merge result against its first parent, which is the tip of the base the merge was made on. This is what merging changes in main now. It is not the three-dot diff of item 1: where the branch holds a change that main already gained identically (or reverted), the three-dot diff lists the file and the merge result does not. Item 1's three-dot form is therefore replaced by this one; the Case below shows the difference.
    - **Merge group:** the files of `git diff --name-only "$BASE_SHA" HEAD`, with `BASE_SHA` the group's `base_sha` (main), so it covers every entry of the queue up to and including this one. The queue builds each entry on the one ahead, so `HEAD^1` is the previous entry and would see only the last entry's own change; the rows then could skip while an entry ahead, whose HOSTS change is part of the tested revision, is not covered by its own run. A merge group runs a row whenever anything it carries, own or ahead, changed HOSTS.
    - A merge result with no first parent difference to main (nothing merged) lists no file.
14. **Evidence names both revisions.** The identify decision JSON and the summary carry `scope` (`pull_request` or `merge_group`), `submitted` (the head SHA the author pushed, or for a merge group the group's head SHA as the queue named it) and `verified` (the SHA actually checked out, `github.sha`), plus the base the diff was taken against. Every row's `result` already states the SHA it ran on; it states `verified`, not `submitted`.
15. **Multi-entry behaviour is proved on a synthetic queue.** TC48 builds a repository in which entry A changes HOSTS, entry B (on top of A) changes only docs, and entry C changes docs on top of B. Identify decides, from the verified revision of each: pull request B alone, "no HOSTS change"; merge group B, "HOSTS changed", listing A's file (A is ahead); merge group C, the same; a merge group of A alone, A's file. The live behaviour of two queued entries is observed once after the WIRE and recorded in the ACT, because the queue builds one entry at a time today (`max_entries_to_build` 1); the synthetic Case holds for any queue size.

16. **Amendment (Kai 12-08): the npmjs target is chosen by the run like the GitHub target.** The three rows that run HOSTS Cases from source (`verify hosts`, `planned hosts changes`, `planned hosts releases`) set `HOSTS_TARGET_NPMJS: fake` beside `HOSTS_TARGET_GITHUB: fake`, so a HOSTS Case that needs an npmjs target gets the local fake and never the real registry. It follows the REQ12 target-selection standard of HOSTS (the run chooses the target; a Case names none). Only these three lines are added to `kaal-hosts.yml`; the installed rows keep their own targets. The line goes live with the CHG27 WIRE, which needs the Owner's go on its exact PR; no separate WIRE.

17. **Amendment (CPO review on #4513): a failed diff is not "no HOSTS change".** The list of changed files is taken by `git diff` alone, and only the filter for HOSTS paths may answer "none". If `git diff` itself fails (an unknown base, a missing first parent, an unreadable revision), the identify row fails with the git error and states no decision, so no row can be skipped on a decision that was never taken. Today `... | grep ... || true` turns both into an empty list. TC48 gets a test: a merge group whose base is not a commit of the repository makes the identify block fail and write no `changed` output.

## Because

A pull request is judged on what it changes, never on how far behind its branch is. A false "HOSTS changed" turns unrelated pull requests red and teaches people to ignore the rows.

## Cases

[TC48](gaps/GAP1-identify-judges-the-change-not-the-lag.case.test.ts) verifies [GAP1](gaps/GAP1-identify-judges-the-change-not-the-lag.md). RED today.

## Out of scope

Any other workflow (`kaal-guides.yml` already uses the merge base), any ruleset or required check, and the installing WIRE.
