# PLAN - kaal-prioritises rc0: ordering and allocation across the planning hierarchy

## Why

The agreed planning hierarchy is **Product Portfolio Plan, Product Plans, Release Plans, Change Plans**. PLANS owns the common artifact, CHANGES gives it Change semantics, RELEASES gives it release semantics (proposal #4151). Ordering and allocating across Releases and Products has no home: today it is a hand-kept page (#4152, not for merge) that drifts. This PLAN supersedes the earlier ROADMAPS framing (CPO amendment on #4161): the capability is **PRIORITISES**, distinct from STRATEGISES (strategic direction), CURATES (backlog ideas) and PLANS (the common artifact). KAAL's own portfolio is its first consumer.

## What

Embryonic, two requirements.

- [REQ1](11-requirements/REQ1.md): a higher-plan block points at an existing block or Case of a lower plan by guid (a reference must resolve, not merely contain a GUID) and never copies its need, so knowledge is stated once.
- [REQ2](11-requirements/REQ2.md): a higher-plan block states its own intent. Intent flows down, evidence flows up: a higher plan is never merely derived from the plans below it. Each level has its own GAPs, BLKs and verifying Cases; a higher block is met by a Case at its own level, which may read lower evidence as input (later Changes).

PRIORITISES owns the generic semantics of ordering and allocation and its Skill, composed with the PLANS artifact. It owns no lower-plan content. Product priorities stay with the Owner/CPO, technical design with the CTO; a plan records their decisions as Owner blocks. Left open: when allocation becomes a commitment, the mechanics of negotiation, and the exact split between Portfolio and Product Plans.

## Where

`packages/kaal-prioritises/02-changes/CHG1` holds intent, requirements, gaps and Cases. The application to KAAL's portfolio belongs to Engineering as consumer (`engineering/prioritises/`, provisional, unnumbered); nothing is created there by this PLAN. The DO would add `13-source` (TypeScript, built to `dist`), `package.json` (`0.0.1-rc.0`, `next`) and `AGENTS.md`.

## Requirements, gaps and Cases

| Requirement | Gap | Case |
|---|---|---|
| REQ1 | GAP1 | TC590 |
| REQ2 | GAP2 | TC591 |

Both Cases are RED today because the package and its `check` command do not exist. A gap is open while its Case is RED. The command `kaal-prioritises check <plan-dir> --plans <plans-dir>` is provisional and follows the SHARES contract (exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR) without restating it.

## Out of scope

A Skill, folder reorder (02-releases, 03-changes), release-set semantics, negotiation mechanics, migration of the #4152 page, promotion, WIRE and publication. This PLAN authorizes no DO; the DO needs the PLAN merged and its blocks GREEN.
