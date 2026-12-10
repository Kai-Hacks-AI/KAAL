# ACT - Engineering CHG18: Engineering holds the Publisher, its declaration, its logo and the rule of what it may do

This retrospective covers [CHG18](../../../../../../../engineering/.kaal/02-changes/CHG18/plan.md): the PLAN [#4350](https://github.com/Kai-Hacks-AI/KAAL/pull/4350) and the DO [#4356](https://github.com/Kai-Hacks-AI/KAAL/pull/4356). `engineering/.kaal/actors/publisher/` now holds `publisher.json` and `publisher-logo.png`, taken from the HOSTS handover, because Kai ruled that HOSTS must not know the Publisher. Case TC35 states the rule (one app, exactly the ability `create-release-tag`, a declared PNG logo, an App id that is `null` or a positive integer) and rejects the four negative fixtures. TC36 verifies BLK1: UNKNOWN while the App id is `null`.

## Liked

The Change is small and has no supplier on `main`: files and one Case that reads them. The one real unknown, the App id, stays visible as an UNKNOWN and nothing stands in for it.

## Learned

- A move between owners needs a copy that survives both sides: the handover was copied to `/mnt/project-files/engineering/publisher-intake/` so neither thread depends on the other's removal.
- The HOSTS Cases TC5, TC21 and TC22 called HOSTS' library; in Engineering the rule is stated on the files, not by importing a supplier that is not installed yet.

## Lacked

- The identity is not yet resolved through HOSTS' generic `appIdentity({ app, declarations })`, and engineering CHG1 BLK1 / TC1 still waits for that. It needs HOSTS CHG13 on `main` and HOSTS as a verified bundled supplier.
- The Owner has not recorded the Publisher App id; the creation ruleset with the Publisher as bypass actor cannot be uploaded without it, and needs the Owner's own GO.

## Longed For

A follow-up Change that aims CHG1's BLK1 / TC1 at `appIdentity` against this folder, once HOSTS CHG13 is promoted; then the Owner records the App id and TC36 turns GREEN.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed.
