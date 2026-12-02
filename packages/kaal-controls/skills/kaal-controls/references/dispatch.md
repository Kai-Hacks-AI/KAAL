# Dispatch Work

Dispatch Work is the first Actor strategy of Controls (AID: Approve Work, Inspect Work, Dispatch Work). It releases subsequent authorized Work for execution: an active handover from a preceding Work result to the start of the subsequent Work. It is not necessarily immediate execution, and Dispatch neither authorizes nor executes the subsequent Work. Judge provides the authorization, the Actor performs the handover, and you, the consumer, define the flow. A Human, an Agent or a Program may perform it or receive the Work, as your policy says.

Use this when you are establishing the Controls that guard a handover in your own context. This guide is the Agent's checklist for that; the library is `scripts/dispatch.mjs`.

## What the library does and does not do

`decideDispatch({ handover, authorization, dispatched })` is a pure function. It answers `dispatch` or `no-act` with a cause, and it performs nothing.

- `handover` is `{ from: { id, revision }, to: { id, revision } }`: the preceding result and the subsequent Work, each an opaque id and a revision. The library never reads what an id means.
- `authorization` is `{ handover, verdict }` with `PASS`, `FAIL` or `UNKNOWN`, bound to exactly one handover. You produce it from your own Controls.
- `dispatched` is the list of handovers already made. It must be a list of valid handovers.

It answers `dispatch` only for a PASS bound to this exact handover (both revisions) when the list is readable and does not hold the handover. Otherwise: `refused` (FAIL), `stale` (the authorization is for another revision), `already-dispatched`, or `unknown` (missing, malformed, unrelated, UNKNOWN, or a record that is not a list or holds an entry that is not a valid handover). UNKNOWN never authorizes, and an unreliable record, one that cannot be read or holds a malformed entry, is never read as an empty one or as one without that entry.

It reads no readiness, sequencing, priority, capacity or composition: those are yours. `allPass` is one optional way to compose: PASS only when every required Control passes for this handover, FAIL when one fails, UNKNOWN otherwise, and also when nothing is required. If another composition suits you, hand any authorization to `decideDispatch`.

## The candidate workflow: RAISE

The Actor spans the whole workflow, left to right. It is not a free-floating act between two Controls. RAISE is a candidate, not approved, frozen, exhaustive or mandatory, and it is meant to be challenged by adopting it.

Provide one concrete Control for each member. Each guards one risk, and none stands for another:

1. **Ready** (to move): guards against incomplete Work. A verification that the preceding result exists and is complete.
2. **Accept** (authorized to move): guards against unauthorized movement. A validation, a judgement by someone allowed to give it. This is the authorization that `decideDispatch` receives.
3. **Insert** (into the target queue): guards against a lost or duplicate handover. A verification that the subsequent Work is queued at the target exactly once.
4. **Stationary** (still at the source): guards against premature source removal. A verification that the source is still present until execution completes.
5. **Executed** (completed at the target): guards against premature closure or re-dispatch. A verification that the subsequent Work completed, or was closed without integration.

The members are not five conditions that must be true at once: they are along the handover. Keep verification (a deterministic Case) apart from validation (a judgement).

## What the Actor stitches between them

Between consecutive Controls the Actor acts and leaves evidence, and takes over no judgement:

- Ready to Accept: **bind the handover**. Record the preceding result and the subsequent Work with their revisions: the one subject of every Control. Evidence: the handover record.
- Accept to Insert: **insert the approved Work once**, under the handover as the idempotency key, through your Hosting mechanics. Evidence: the authorization and the act receipt with the target item.
- Insert to Stationary: **hold the source** and remove nothing. Evidence: the source-present record.
- Stationary to Executed: **link the target item to the handover** and read the target's state. Evidence: the dispatch ledger entry; Executed adds completion or unsuccessful closure to it.

## Outcomes and the record of handovers

A handover is exactly one of: never dispatched (a readable record with no entry), dispatched and open (an entry, not yet executed: the normal state after Insert), executed, or closed unsuccessfully (declined or withdrawn). Open, executed and closed unsuccessfully all stay in `dispatched`, so a retry gets `already-dispatched` and declined Work is never silently raised again. A deliberate re-dispatch needs a new authorization for a new handover or a new revision. Not yet executed is not UNKNOWN: UNKNOWN is a record or a target you cannot read.

Dispatch has no prerequisite on the execution of the Work it dispatches. Do not ask for evidence of execution before a first dispatch: Executed guards what happens after.

When Stationary and Executed are both true, cleaning up the source can be separately authorized and done by a corrective action through your Hosting mechanics. Stale work is identified by a Judge and retired the same way. Neither is a fourth strategy.

## Checklist for the Agent establishing the Controls

1. Name the handover in your context: what is the preceding result, what is the subsequent Work, what is a revision of each.
2. For each of the five members, name the concrete Control, its kind (verification or validation) and the evidence it reads. Say where a member is unnecessary in your context and why, for instance a source that is never removed.
3. Compose the authorization from them in your own policy. Write sequencing, priority and capacity as your policy, not as Dispatch.
4. Decide where the record of handovers lives and make it readable; say what UNKNOWN is for it.
5. State the Hosting mechanics you need: the revision of each side, whether the handover was already made, making the Work available once, and the state of the target. Where your platform cannot give one, the answer is UNKNOWN and nothing is dispatched.
6. Run `decideDispatch` on a case for each cause (PASS, FAIL, UNKNOWN, stale, already dispatched, unreadable record) before wiring it, and keep those cases.
