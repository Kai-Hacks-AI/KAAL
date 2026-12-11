---
id: CHG44
guid: 86bd3782-7aee-465f-aa0f-40542feef4ca
---

# PLAN - a WIRE is a copy of what is already on main

## Change

A WIRE is a standard change (Owner, 12-11): the content is already reviewed and on main, and the WIRE only copies it into place under `.github/`. Nothing checks that today: a pull request from any `wire/*` branch passes `route` whatever it contains, and only the reviewer's eyes compare it with main.

## From

`route` (CHG41) judges the branch name of a delivery to `.github/`. No row judges whether a WIRE delivers only what main already holds.

## To

The Owner's four rules, as one rule: **a WIRE changes only by bytes that already exist on main, and brings nothing new.**

1. **A row `wire`** (a job of `kaal-releases.yml`, shown as `KAAL releases / wire`, independent of the other rows), run on pull requests and on merge groups, in the same way as `route`: the command and the script are read from `main` itself (`ref: main`), never from the delivery or its target. A merge group is attributed to its one pull request as `route-source.sh` does, with the same UNKNOWN for anything ambiguous.
2. **Applicability.** The row judges only a delivery whose head branch is `wire/*`. For any other delivery it states `wire: PASS (not a WIRE: nothing to compare)` and nothing else; that is not a judgement of the delivery, `route` already judges it.
3. **The comparison.** For every path the WIRE adds or modifies against its base (a rename counts as an add), the row compares the file's content and mode with the files of the tip of `main`: the file must be **a byte copy, with the same mode, of some file that exists on main**. The source need not be under `engineering/.kaal/wiring/` (rule 1); it need only be on main (rule 2) and identical (rule 3). Identity is the Git blob of the file and its mode, which is byte equality, not a similarity. A path that is deleted is not new content and is reported, not refused. A path that is a symlink or a submodule is UNKNOWN (it is not a copy of content). The line names, for each file, the source path on main it copies, so a reviewer sees the mapping and not only the verdict.
4. **Verdicts, verdict first, one line.** `wire: PASS (n files, each a copy of a file on main)`; `wire: FAIL (<path>: not a copy of any file on main; ...) → skill kaal-releases` when any added or modified file brings something new (rule 4); `wire: UNKNOWN (...)` when main or the diff cannot be read, the merge group is ambiguous, or a path cannot be compared; `wire: ERROR (...)` for a misused command. The row fails on anything but PASS. UNKNOWN stays distinct from FAIL and is never PASS.
5. **One value for two readers (CHG26).** The same value is a job summary line for a person and a JSON job output `result` for an agent (`row`, `outcome`, `reason`, `counts` of files and copies, `failed` paths, `os`, `artifact`), on every path of the script. A failure before the script runs writes no `result` (the common limitation recorded in the CHG41 ACT); the job then fails, never passes.
6. **Not required.** Making `wire` a required check is a ruleset change that needs the Owner's go. The source (`wire-copy.sh`, the job in `kaal-releases.yml`) is under `engineering/.kaal/wiring/workflows/`; delivering the workflow to `.github/workflows/` is a WIRE that needs the Owner's go (and is itself checked by this row once it exists).

## Because

The Owner's reading of a WIRE (12-11): it does not need to come from `.kaal/wiring`, it must come from main, it must be the same as what is on main, and it can contain nothing new. Making that a check turns a reviewer's manual comparison into evidence, and it removes the one trust the lockdown still rests on (a `wire/*` branch name). Equality is judged on content, so it holds whatever the branch is called and whoever pushed it.

## Test Cases

[TC629](gaps/GAP1-a-wire-is-a-copy-of-main.case.test.ts) verifies [GAP1](gaps/GAP1-a-wire-is-a-copy-of-main.md). RED today: there is no `wire-copy.sh` and no `wire` row. It runs the real script in a temporary Git repository with a real `main`: an exact copy of a file on main passes and names its source; the source may be any path of main (not only the wiring folder); a changed byte, a new file and a changed mode each FAIL and name the path; a WIRE that copies some files and adds one new file FAILs; a rename of an existing file passes; a deletion is reported and does not fail; a symlink or a submodule is UNKNOWN; an unreadable main or diff is UNKNOWN; a non-`wire/*` delivery states "not a WIRE" and passes; the `result` output and the summary agree on every path; and the workflow source holds the job, reads the script from `main` and never from the delivery, and keeps `pull-requests: read` only on the jobs that need it.

## Out of scope

Making `wire` required, the WIRE of the workflow, a ruleset for `wire/**`, the common `result`-output limitation for failures before the script, and any comparison of a WIRE with its `wiring` source specifically (the rule is any file of main).
