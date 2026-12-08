---
id: CHG21
guid: 780ab78b-96ce-4580-a638-bc18c1985319
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 072e51ff-b133-4f4e-a456-d61d6c0216da
    kind: planned
    reason: GAP1 - HOSTS cannot list tags at a revision or resolve a revision; RED until the CHG21 DO
  - guid: f1a22499-4256-40bd-991e-42f405629103
    kind: planned
    reason: GAP2 - HOSTS cannot export a revision's tree; RED until the CHG21 DO
  - guid: 082e1edd-70e4-4445-bf00-56b0deed3d52
    kind: planned
    reason: GAP3 - HOSTS reports an unavailable repository or revision as a crash; RED until the CHG21 DO
---

# PLAN - HOSTS offers the Git reads PACKAGES needs (rc.1)

## Why

PACKAGES' release identity check needs to know which tags point at a commit and to re-Pick the tree at a tag (`/mnt/project-files/packages/hosts-needs/packages-needs-on-hosts-rc1-2026-12-08.md`, GT1 to GT3). Kai (2026-12-08): HOSTS abstracts git, and raises what BOOTS or PACKAGES need. HOSTS already creates a release tag on GitHub (`createReleaseTag`); this adds the local reads, and only reads.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-tags-and-revision.md) | Callers spawn `git tag --points-at` and `git rev-parse` themselves. | `gitTagsAt(repo, revision)` lists the tags that point at a revision, and `gitResolve(repo, revision)` returns the commit it names. (PACKAGES GT1) |
| [GAP2](gaps/GAP2-export-tree.md) | Callers run `git archive` and read binary stdout themselves. | `gitExport(repo, revision, file)` writes the source tree of a revision to an archive file, without touching the working tree. (GT2) |
| [GAP3](gaps/GAP3-git-unavailable.md) | A missing repository, revision or git program surfaces as a thrown error or raw stderr. | Each git function reports an unavailable repository, an unknown revision or a missing git program plainly as UNKNOWN, never as success and never as a crash. (GT3) |

## What the DO does

- Adds one git module, built on the argument-list command run of CHG20 (this Change's DO needs CHG20's `runArgv`, a real technical dependency), and exports it with declarations and README shapes.
- Reads only: no commit, tag, fetch or push. The release tag is still created through `createReleaseTag`, and HOSTS decides no tag name.
- Cases use a repository the Case builds in a temporary folder, on three operating systems, including a missing repository, an unknown revision and a missing git program.
- Adds REQ17 (guid `d68e7ee7-b7ef-4345-a7ac-ef50beae971c`, the target the gaps name) stating these functions, and its requirement Case, proven on Linux, Windows and macOS.

## Dependency

The DO waits for the CHG20 DO (`runArgv`), nothing else. The PLAN does not.

## Not here

Creating or moving tags, any network git operation, any consumer migration, version or tag rules, any WIRE, ruleset, tag or publication.
