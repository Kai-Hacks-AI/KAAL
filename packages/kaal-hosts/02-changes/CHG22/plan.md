---
id: CHG22
guid: 19065d2a-d79f-4ccf-b706-ccaef8f38c4f
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 073bd116-21f9-4d4a-8f62-9469575709d0
    kind: planned
    reason: GAP1 - HOSTS cannot tell where an installed package ships a file; RED until the CHG22 DO
---

# PLAN - HOSTS tells where an installed package ships a file (rc.1)

## Why

BOOTS' PLAN CHG11 (#4492, BLK2) adopts HOSTS for everything the host does and finds one real gap: BOOTS reads the Skill it installs from `<workspace>/node_modules/<package>/skills/<skill>` and no rc.0 function resolves where an installed package ships a file. Kai (2026-12-08): needs from BOOTS and PACKAGES are raised, and nothing new goes into rc.0. This PLAN answers BLK2 (guid `b364879a-911b-4347-90ae-7c9c93d65418`). HOSTS decides the name and signature, as BLK2 says.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-installed-package-path.md) | No function resolves a file shipped by an npm package installed in a consumer's workspace. `resolveWorkspacePath` refuses a `node_modules` part on purpose and `packageResource` works from the running module, not from the consumer's workspace. | `installedPackagePath(workspace, packageName, relativePath)` returns the absolute path of what the package ships at `relativePath`, or says the package (or the path) is not installed. A package npm reaches through a link (pnpm, workspaces, a hoisted parent `node_modules`) is found. A `..` part or an absolute `relativePath` is refused, and so is a package name that is not a valid npm name. |

## What the DO does

- Adds `installedPackagePath` to the public library with declarations and README shape (CHG19's standard). It finds the package the way Node does, by walking up from the workspace through each `node_modules`, follows links on the way (a pnpm store), and then joins the package-relative path.
- Result vocabulary: found (absolute path, the logical path under `node_modules`, and the real path when it differs), not installed, or path not shipped; a refused argument is an invocation error. An unreadable folder is UNKNOWN, never "not installed".
- Cases build the layouts in a temporary folder: a plain `node_modules`, a hoisted parent, a scoped name, a symbolic link or junction as pnpm lays it out (where the host allows links, never asked of a Windows host without the privilege), a missing package, a missing path, `..` and an absolute `relativePath`.
- It reads only: no write, no install, no network. It judges nothing about the package (BOOTS decides what is a Skill).
- Adds REQ18 (guid `e78c732d-ae3b-4a66-a526-e69b3cfc8745`, the target the gaps name) stating these functions, and its requirement Case, proven on Linux, Windows and macOS.

## Amendment 1 - containment within the resolved package root (CPO review 2026-12-08)

**Change:** the definition of the result and the permanent requirement Case (REQ18).
**From:** the PLAN said only that links on the way are followed and `..` or an absolute path is refused, so a link inside the package that points out of it was not covered.
**To:** the package root is the package folder found through `node_modules`, with a link to it followed (a pnpm store, a workspace link): that link is legitimate, and the **resolved package root** is its real path. The requested path is joined to the resolved package root, and its own real path must lie inside the resolved package root. A link inside the package whose target is outside the resolved package root (a `skills` link to `/etc`, to a sibling package, or to the workspace) is refused with its own diagnostic, whether the link is the last part or an earlier part. A link inside the package that stays inside it is followed. A link loop or a dangling link inside the package is reported, never followed forever, and a path that does not exist is "not shipped". The result names the resolved package root and the real path, so a caller can see what was checked. Containment is compared by path parts on the real paths (never by string prefix), so `pkg-evil` is not inside `pkg`, and on Windows by the case rule of the volume.
**Because:** CPO review of #4494: follow legitimate package-root links, but define and verify resource containment.
**Case:** the requirement Case builds, in a temporary folder and on each operating system that allows links: a plain package, a package reached by a link (found), an internal link staying inside (found), an internal link escaping to a sibling, to the workspace and to an absolute path (each refused), an escaping link in an earlier part, a prefix lookalike folder (refused), a link loop and a dangling link (reported), and a missing path. TC79 stays RED. A Windows host without the privilege is not asked for symbolic links (junctions are used for the package-root link).
**Blank-line option:** closed. Existing `appendLineOnce` formatting is accepted, so nothing about it is raised.

## Release note

The BOOTS DO (CHG11) waits for BLK2 on main, which needs this DO and an rc.1 on npmjs; if BOOTS ships rc.0 first, Kai decides, as CHG11 says. This PLAN changes neither.

## Not here

The optional blank-line parameter of `appendLineOnce` (held until Kai decides), any change to `resolveWorkspacePath`, which keeps refusing `node_modules`, reading the package file (callers use `readText` on the result), any consumer migration, any WIRE, ruleset, tag or publication.
