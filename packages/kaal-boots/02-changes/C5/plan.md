# PLAN - KAAL BOOTS registry of what is installed

## Intent

KAAL BOOTS knows deterministically what is registered, what is installed and where. Its core job is that registry, and it needs no Git or GitHub knowledge to do it.

## Current and target

Today `kaal init` only writes the CASE standard, and `kaal install <package> <skill>` copies a Skill from `node_modules/<package>/skills/<skill>` into a directory the consumer names and links it from the agent instructions. Nothing records what is installed, and the Skill location is fixed to `skills/`.

Target model, as the Owner aligned it. The tarball that PACKAGES produces carries Skills at its root under `skills/<name>/` (PACKAGES packs `dist` unchanged, so source `dist/skills/<name>/` lands there, per PACKAGES C7), and npm only transports it. `kaal init <package>` puts the package into `.kaal/`, which is the installed truth. `kaal place` copies an installed Skill to `.agents/skills/<name>` or `.claude/skills/<name>`, so BOOTS knows from `.kaal/` whether each location holds it. The registry answers three questions: what is registered, what updates are possible (npmjs first, other sources later), and what is installed. Installation is soft, a local copy, or hard, a pull request. For the hard route BOOTS only prepares the files in the working tree, and the pull request is not its job.

This first Change covers two of the three questions: what is registered and installed (REQ5), and where it is placed (REQ6). The update question needs a source adapter, such as npmjs, and follows in its own Change. The existing `kaal install` stays until the registry replaces it, and its removal is a separate decision.

BOOTS does not restructure a Skill. It installs and places the whole Skill folder as the tarball delivers it, whatever the Skill organises inside (the LASER convention of `scripts/`, `libs/`, `assets/`, `evals/`, `references/` is the Owner's; PACKAGES lays it out, BOOTS never inspects or requires it).

## Test Case

RED Cases TC5, TC6 and TC7 go through the public interface only: the packaged BOOTS, fixture packages whose tarballs carry `skills/greeter/` at the root, `kaal init <package>`, `kaal place` and `kaal list --json`, in a consumer that is not a Git repository.

- TC5 (REQ5): `kaal list --json` is empty at first. After `kaal init <package>` it reports the package, its SemVer, the supplied digest and its Skill as installed. The Skill has no version of its own, because the package owns version identity (Owner decision) and the Skill inherits it. After the package leaves `node_modules`, the report is unchanged and the Skill still runs from `.kaal/`. A repeat of `init` leaves the report and every byte under `.kaal/` identical.
- TC6 (REQ6): `kaal list --json` reports `absent` for both locations, then `same` after `kaal place --to agents`, and the same for `claude`. The placed Skill equals the installed one byte for byte and still runs from `.agents/skills/` with its libs and assets. A local edit in one location reports `differs`, and `place` does not overwrite it. Placing again over the local edit is refused and leaves the edit untouched. A removed location reports `absent` again.
- TC7 (REQ6): two fixture packages supply a Skill with the same name. A bare `kaal place <skill>` is ambiguous, places nothing and names both packages. `--from <package>` selects one, and the other package's Skill never replaces what the first placed.

Skill identity is the package plus the name, so the same name from two packages can coexist in `.kaal/` and is never resolved silently.

Package identity is SemVer plus content digest, owned by PACKAGES. BOOTS preserves both through installation and registration as delivered, and never derives or alters them. The registry is shaped for all CASE elements, which a package may deliver, but only Skills are installed and placed now. No independent element versioning and no new install mechanisms.

Dependency: the supplied digest comes from PACKAGES' identity implementation, whose metadata contract the CTO decides. Until it lands, TC5's fixture supplies the digest as `kaalIdentity.digest` in its `package.json`, a provisional placeholder, and the Case asserts exact equality with that supplied value, so BOOTS cannot pass by deriving its own. When the contract is decided, only the fixture and the one location BOOTS reads change.

## Scope

PLAN only: REQ5, REQ6 and their RED Cases (TC5 to TC7), which fail now because `init <package>`, `place` and `list` do not exist. The DO makes them GREEN. Not here: update discovery, other sources, extensible commands, the pull-request route, removing `kaal install`, and rc.0, which stays as it is. The registry's file format and `.kaal/` layout are chosen in the DO and stated in its documents, because the Cases test only the reported behaviour.


## Placement

C5 and its RED Cases stay outside the rc.0 promotion. The PR is held, not merged, until the BOOTS promotion has merged, and then it is retargeted so that it does not enter that promotion.

## Blocks

- [blocks/](blocks/): BLK1 package identity supplied, a dumb need (id, guid, need, role) with its change-only Case TC8 beside it. TC8 verifies the block and reads the supplier Case's Observer report (`kaal-tests/observer@1`) that the consumer passes in. The block is met only when that report shows GREEN, succeeded and complete. A confirmed guid alone is not evidence. Missing, incomplete or failed-execution evidence is UNKNOWN (a skipped Case), never GREEN, and RED is only an observed verification failure. TC8 pins the PACKAGES identity Case TC20 (guid `db04a36c-c43d-4195-a411-e3be309861c2`, on main since promotion #4019), and the block is open until that Case reports GREEN, succeeded and complete; its metadata contract is the CTO's decision.

## Status: BLOCKED

The DO does not start until TC8 is GREEN, which UNKNOWN and RED both prevent. The block holds no status: it is open until its Case (`verifies: [block guid]`) is GREEN, derived from the Case's outcome. No solution and no owner is named. TC5's provisional `kaalIdentity.digest` fixture changes when the contract is decided.
