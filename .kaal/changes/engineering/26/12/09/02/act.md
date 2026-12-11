# ACT - Engineering CHG28: one workflow stages a KAAL package on npmjs, the Owner approves there, and a second run confirms

This retrospective covers [CHG28](../../../../../../../engineering/.kaal/02-changes/CHG28/plan.md): PLAN [#4482](https://github.com/Kai-Hacks-AI/KAAL/pull/4482) with amendment [#4519](https://github.com/Kai-Hacks-AI/KAAL/pull/4519), and DO [#4514](https://github.com/Kai-Hacks-AI/KAAL/pull/4514). The new source `engineering/.kaal/wiring/workflows/kaal-publishing.yml` is started by hand only, holds no token and no secret and uses no GitHub environment. `prepare publishing` refuses unless it runs from main (and, for staging, at the revision the authorization names), proves from the live tag ruleset that the release tags are covered and immutable, then Picks, Packs and Ship-verifies the artifact and keeps the original receipt. `stage publishing` stages exactly that tarball with `npm stage publish --provenance`. The Owner approves on npmjs. `confirm publishing` is a later run that binds to the original staging run and all seven authorized fields and reads the registry.

## Liked

- The delivery model of the PLAN (Ship stages, the Owner approves at the destination, Confirm verifies) turned out to be what npmjs staged publishing does, so no GitHub environment was needed. Kai's question "why do we need the environment" removed a duplicate approval.
- The refusal Cases run the cut blocks with a fake `npm` that records every call, so "refused before the registry is touched" is shown, not claimed.
- The CPO's three review points (coverage and immutability, Confirm independent of later main revisions, binding to the original run and every field) each became a Case before the code.

## Learned

- A Case change in a DO needs the PLAN amendment first; here that meant one amendment round (#4519) after the first DO.
- Confirm must judge what was authorized and staged, not what main says now. The first DO used the same guard for both modes and would have refused Confirm after main moved.
- The standard (`standard.md`) fits a manual workflow except for the identify row; the PLAN states the deviation and the decision is written by prepare.
- Release mechanics (version, tag, dist-tag rules, `latest` never an rc) are provisionally Engineering's and move later, likely to RELEASES.

## Lacked

- No live run. Whether the workflow token can read the repository's rulesets, whether `npm stage publish` accepts the OIDC identity, and whether `npm view` shows a staged-then-approved version are shown only by the first run, which is a separate Owner go.
- The two inline npm calls are marked as a stopgap for the HOSTS npmjs abstraction and PACKAGES Ship and Confirm.
- `kaal-publishing.yml` still runs the PACKAGES tool by its `.mjs` path; Engineering CHG29 moves it behind one script before PACKAGES CHG25 lands.

## Longed For

HOSTS owning the npmjs abstraction and PACKAGES Ship and Confirm doing the stage and the registry Confirm through it, so that this workflow only wires.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset, required check, registry setting or publication was changed. Installing the workflow is a WIRE, the npmjs trusted-publisher entry is the Owner's setting, and the first run is a separate go, each on its exact object.
