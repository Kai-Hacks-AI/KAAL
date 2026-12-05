# PLAN - KAAL BOOTS registry of what is installed

## Intent

KAAL BOOTS knows deterministically what is registered, what is installed and where. Its core job is that registry, and it needs no Git or GitHub knowledge to do it.

## Current and target

Today `kaal init` only writes the CASE standard, and `kaal install <package> <skill>` copies a Skill from `node_modules/<package>/skills/<skill>` into a directory the consumer names and links it from the agent instructions. Nothing records what is installed, and the Skill location is fixed to `skills/`.

Target model, as the Owner aligned it. The tarball that PACKAGES produces carries Skills under `dist/skills/<name>/`, and npm only transports it. `kaal init <package>` puts the package into `.kaal/`, which is the installed truth. `kaal place` copies an installed Skill to `.agents/skills/<name>` or `.claude/skills/<name>`, so BOOTS knows from `.kaal/` whether each location holds it. The registry answers three questions: what is registered, what updates are possible (npmjs first, other sources later), and what is installed. Installation is soft, a local copy, or hard, a pull request. For the hard route BOOTS only prepares the files in the working tree, and the pull request is not its job.

This first Change covers two of the three questions: what is registered and installed (REQ5), and where it is placed (REQ6). The update question needs a source adapter, such as npmjs, and follows in its own Change. The existing `kaal install` stays until the registry replaces it, and its removal is a separate decision.

## Test Case

RED Cases TC5 and TC6 go through the public interface only: the packaged BOOTS, a fixture package whose tarball carries `dist/skills/greeter/`, `kaal init <package>`, `kaal place` and `kaal list --json`, in a consumer that is not a Git repository.

- TC5 (REQ5): `kaal list --json` is empty at first. After `kaal init <package>` it reports the package, its version and its Skill as installed. After the package leaves `node_modules`, the report is unchanged and the Skill still runs from `.kaal/`. A repeat of `init` changes nothing.
- TC6 (REQ6): `kaal list --json` reports `absent` for both locations, then `same` after `kaal place --to agents`, and the same for `claude`. A local edit in one location reports `differs`, and `place` does not overwrite it. A removed location reports `absent` again.

## Scope

PLAN only: REQ5, REQ6 and their RED Cases, which fail now because `init <package>`, `place` and `list` do not exist. The DO makes them GREEN. Not here: update discovery, other sources, extensible commands, the pull-request route, removing `kaal install`, and rc.0, which stays as it is. The registry's file format and `.kaal/` layout are chosen in the DO and stated in its documents, because the Cases test only the reported behaviour.
