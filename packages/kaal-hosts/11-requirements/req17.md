---
id: REQ17
guid: d68e7ee7-b7ef-4345-a7ac-ef50beae971c
serves: [hosts/I2]
---

# REQ17 - HOSTS reads a local git repository for tags, commits and trees

PACKAGES asks which tags point at a commit and wants the tree of a tag exported, without spawning git itself. HOSTS reads only: it commits nothing, creates or moves no tag, fetches and pushes nothing, and decides no tag name (a release tag is created through `createReleaseTag`).

- `gitResolve(repo, revision)` returns the commit a revision (a branch, a tag, a commit, `HEAD`) names: PASS with `{ commit }`.
- `gitTagsAt(repo, revision)` returns the tags that point at that commit, sorted, with the commit; lightweight and annotated tags both count. A commit without a tag is PASS with an empty list, an observed fact.
- `gitExport(repo, revision, file, {prefix})` writes the revision's source tree to a gzip tarball at `file` without touching the working tree: committed content only, never uncommitted or untracked files, and `export-ignore` is honoured as `git archive` does. An existing `file` is FAIL `file-exists` and is not replaced; a missing folder for it is FAIL `folder-absent`. The tarball is one `extractArchive` and `listArchive` can read.
- A missing git program (`git-not-found`), a folder that is not a repository git can read (`repository-unavailable`) and a revision that names no commit (`revision-unknown`) are each UNKNOWN, with a `GitUnavailable` in `detail` saying which; never a pass and never a crash. An export that fails leaves no file behind.
- An invalid invocation (an empty repository or revision, or a revision that begins with `-`, which git could take for an option) is a `HostsError` `USAGE`.

All calls use the argument-list command run, with no shell, and prompt for nothing. The function names and shapes are the CHG21 PLAN's proposal. Proven on Linux, Windows and macOS by TC85.
