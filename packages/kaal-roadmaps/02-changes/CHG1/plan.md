# PLAN - kaal-roadmaps rc0: allocation across Releases, composed with the PLANS artifact

## Why

PLANS owns one planning form, CHANGES gives it Change semantics, RELEASES gives it release semantics (proposal #4151). Allocation across successive Releases, and across packages, has no home: today it is a hand-kept page (#4152, not for merge) that drifts. Owner/CPO decision (12-06, comment on #4152): start ROADMAPS now as an embryonic capability, with KAAL's own portfolio roadmap as its first consumer.

## What

Embryonic, one requirement. [REQ1](11-requirements/REQ1.md): a roadmap is a PLANS plan whose blocks **point** at an existing block or Case of a package's release plan by guid (a reference must resolve, not merely contain a GUID) and never copy its needs; status is derived from those plans, never written down. A roadmap stays open as Releases complete (allocation continues).

ROADMAPS owns the generic roadmap semantics and its Skill, composed with the PLANS artifact. It owns no package content and takes no product priorities (Owner/CPO) or technical design (CTO): a roadmap records those decisions as Owner blocks. Left open on purpose, as in #4151: when allocation becomes a commitment, and the mechanics of negotiation.

## Where

`packages/kaal-roadmaps/02-changes/CHG1` holds intent, requirement, gap and the Case. The application to KAAL's portfolio belongs to Engineering as consumer; its cross-package artifacts go provisionally under `engineering/roadmaps/` (unnumbered). Nothing is created there by this PLAN. The DO would add `13-source` (TypeScript, built to `dist`), `package.json` (`0.0.1-rc.0`, `next`) and `AGENTS.md`.

## Requirement, gap and Case

| Requirement | Gap | Case |
|---|---|---|
| REQ1 | GAP1 | TC590 |

TC590 is RED today because the package and its `check` command do not exist. GAP1 is open while TC590 is RED. The command name `kaal-roadmaps check <roadmap-dir> --plans <plans-dir>` is provisional and follows the family naming (tests verify, controls check); it follows the SHARES contract (exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR) without restating it.

## Out of scope

A Skill, folder reorder (02-releases, 03-changes), release set semantics, negotiation mechanics, any migration of the #4152 page, promotion, WIRE and publication. This PLAN authorizes no DO; the DO needs the PLAN merged and its blocks GREEN.
