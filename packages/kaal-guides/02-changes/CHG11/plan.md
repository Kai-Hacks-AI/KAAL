# PLAN - A first publication follows one runbook standard

## Intent

Kai (CTO, 2026-12-09): SHARES 0.0.1-rc.0 was the second first publication done by hand, and each exposed the same gaps: the Owner's authorization was not kept anywhere durable, the registry state afterwards (`0.0.0-stage`, `latest` on a release candidate) was a surprise, and Confirm had no way to tell a first publication from any other. HOSTS recorded all three as discrepancies in `14-operations/release-readiness.md`. The first publication of a package cannot be automated: a trusted publisher can only be configured on a package that already exists. So it needs a standard of its own, written once, so that the next package does not rediscover it.

GUIDES owns guidance (agent-facing how-to, on top of what other capabilities decide). This Change adds that guidance. It decides no publishing mechanism.

## What exists, and is referenced, not restated

- Engineering [CHG28](../../../../engineering/.kaal/02-changes/CHG28/plan.md) (`kaal-publishing.yml`): the workflow that stages from rc.1 on, the authorized field set (items 13 and 18: `name`, `version`, `integrity`, `distTag`, `destination`, `registry`, `revision`), `--tag next` for a prerelease, the stage-only trusted publisher (item 4), the `stage_run` receipt and Confirm. The standard names it and never copies its rules.
- PACKAGES Ship and Confirm (`packages/kaal-packages/skills/kaal-packages/references/shipping.md`, `shipping-npmjs.md`): the verified artifact, release authorization before Ship, Confirm against the destination.
- HOSTS [CHG18](../../../kaal-hosts/02-changes/CHG18/plan.md): the generic npmjs abstraction (view, fetch, pack, stage).
- HOSTS' record `14-operations/release-readiness.md` (rc.0): the three discrepancies and the manual runbook this standard generalises.

## Current and target

Current: no standard. Each first publication gets a one-off runbook in the project files, the Owner's authorization lives in chat, and the registry's state afterwards is checked by whoever remembers to.

Target, [REQ11](../../11-requirements/req11.md) (new): the Skill carries a reference `first-publication.md` and an authorization template (`assets/first-publication-authorization.md`). The standard states, in this order:

1. **The first publication of a package is manual, by the Owner.** It runs from the exact artifact Pack produced at a named main commit. No automation: the registry has no package yet to hold a trusted publisher.
2. **Durable authorization before the tag and the publish.** The Owner's authorization of the exact tarball is a file in the package, `14-operations/releases/<version>/authorization.md`, committed on main before anything is tagged or published. It binds the fields Engineering's CHG28 already names (the template carries them; it adds `authorizedBy` and `authorizedAt`), so the same record serves the later workflow. Chat is not a record. (This folder is the package's release record. It is not `02-releases`, RELEASES' folder for release Cases, which does not exist yet.)
3. **The expected registry state afterwards is stated, not discovered.** For a first publication of a prerelease, `npm view` shows the versions `0.0.0-stage` and the release, and the dist-tags `latest` and `next` both on the release. Both packages published so far (HOSTS and SHARES rc.0) show exactly this; `0.0.0-stage` is npm's, observed twice and not documented, and the standard says that. Any other state is a discrepancy the record names. The expected state is a data block in the reference, so a check can read it.
4. **From the second publication on, `--tag next` leaves `latest` where it is.** The first publication is the only time `latest` moves to a release candidate, and only because npm puts it there.
5. **Trusted publishing is configured only after the package exists,** stage-only as CHG28 item 4 states, by the Owner, and only after Confirm accepted the first publication. rc.1 is the first run through the workflow.
6. **The record after the publish** goes into the same `releases/<version>/` folder: the registry view, the integrity compared with the authorization, and every discrepancy with the Owner's disposition.

**Needs, handed over (no solution written here, nothing written into others' folders):** Engineering's and PACKAGES' Confirm must be able to accept the state of item 3 only when the receipt says the run is a first publication, and refuse it for any later one. Nothing on main provides that flag today (checked: CHG28, `shipping.md`, HOSTS CHG18). A receipt field is the obvious shape, and naming it is theirs. This is not a block: the standard is useful and testable without it.

## Gap

| Id | What | Case |
|---|---|---|
| GAP1 | no first-publication standard, no authorization template | TC45 |

TC45 reads the Skill's files, not wording: the reference and the template exist; the template's front matter carries every field of CHG28 item 18 (read from that item, UNKNOWN when CHG28 is not in the checkout) plus `authorizedBy` and `authorizedAt`; the reference's `expected-state` data block parses and says versions `0.0.0-stage` and the release placeholder, `latest` and `next` on the release; the Skill still validates (TC12 is unchanged and covers it). RED today: neither file exists.

## No block

Nothing here waits on another delivery. Status: not blocked.

## DO

Add REQ11 with its requirement Case, the reference and the template to `13-source/skills/kaal-guides` (the Skill is LASER-shaped: `references/`, `assets/`), the Skill's pointer to the reference, and TC45 GREEN. If the first publication is wanted verified by a command rather than a Case, that is a separate Change (a `verify` of a `releases/<version>/` folder), not this one.

## Out of scope

Any change to PACKAGES, Engineering or HOSTS, the receipt flag of the need above, the trusted-publisher settings, any WIRE, ruleset, publication or eval run. Rewriting HOSTS' or SHARES' records: they stay as written.
