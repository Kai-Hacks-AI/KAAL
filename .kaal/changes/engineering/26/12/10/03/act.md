# ACT - Engineering CHG33: one workflow shape for every capability

This retrospective covers [CHG33](../../../../../../../engineering/.kaal/02-changes/CHG33/plan.md): PLAN [#4621](https://github.com/Kai-Hacks-AI/KAAL/pull/4621) with amendment 1 [#4642](https://github.com/Kai-Hacks-AI/KAAL/pull/4642), and DO [#4635](https://github.com/Kai-Hacks-AI/KAAL/pull/4635). Engineering now has a prototype impact resolver, `impact.sh`, and the shape in STD1 item 9. The resolver reads `<folder>/.kaal/config/<cap>.conf` from a checkout of main and answers, for the changed paths, whether the capability is affected, every applicable configuration with the union of their targets, the Change contexts of the delivery and which are relevant, and the whole row tree with `runs`, `reason` and `required: false` on the open rows. An unreadable conf is UNKNOWN, never a silent no. No existing workflow, WIRE, ruleset or required check changed.

## Liked

- Kai's chat sketch became a PLAN with Cases that ran RED to GREEN quickly, because the contract was a JSON answer from a script and not a workflow.

## Learned

- The first DO took "the nearest conf wins" and "a Change was touched" too literally. The CPO's review asked for all applicable configurations and for Change contexts. A boolean and a first match would have verified too few targets, and the correction needed a PLAN amendment (#4642) before the Cases could change. Ask what a delivery spanning several packages and several Changes looks like before fixing the shape of an answer.
- Kai's rule of 12-10 applies to this Change's own Needs: BLK1 to BLK3 carry no block Case yet (see Needs left open).

## Lacked

- No workflow calls `impact.sh` yet, so the shape is shown by Cases and not by a CI run. The standard Tests and Controls of the capabilities are not yet target-agnostic (BLK3), so `verify <cap> standard` has nothing to call.

## Longed For

The machinery of CHANGES and RELEASES to say which Changes and releases are open and which capability a Change belongs to, so the relevance of a Change context stops resting on conf coverage.

## Needs left open

Closing the prototype does not close its Needs. They stay unmet and open, carried forward into the Change that moves a workflow onto the shape:

- [BLK1](../../../../../../../engineering/.kaal/02-changes/CHG33/blocks/BLK1-open-changes.md), CHANGES: a machine answer to which Changes are open and which are active. Unmet. The open rows use `planned-check.sh` as a stand-in, and the relevance of a Change context rests on conf coverage.
- [BLK2](../../../../../../../engineering/.kaal/02-changes/CHG33/blocks/BLK2-open-releases.md), RELEASES: a machine answer to which releases are open. Unmet, with the same stand-in.
- [BLK3](../../../../../../../engineering/.kaal/02-changes/CHG33/blocks/BLK3-standard-tests-target-agnostic.md), each capability: standard Tests and Controls that take the target from the consumer. Unmet; `verify <cap> standard` has nothing to call yet.

None of the three has a block Case that reads the supplier's own evidence. Each is owed when a workflow moves onto the shape, and no workflow moves before its block Case is GREEN.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. Each existing workflow (hosts, releases, guides, publishing) moves onto the shape by its own small Change and its own WIRE.
