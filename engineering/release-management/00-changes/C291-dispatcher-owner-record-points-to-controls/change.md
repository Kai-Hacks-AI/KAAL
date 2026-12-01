# release/C291 PLAN: release/C73 stops being the Dispatcher's owner record and points to Controls

## Reason
Owner ruling (Kai, 1 Dec, for now): Controls owns the AID apps in 0.0.1, so the Dispatcher too; Hosting keeps every GitHub mechanic. architecture/C290 (PLAN #3600) states the concept and says the filed records stay until their owners change them. release/C73 is Release's filing of the Dispatcher: its identity, its first action (raise the PROMOTION) and its boundary. Owner agreed that old owner records are retired (1 Dec, "old owners: agree"). This PLAN is Release's step.

## What changes (DO, docs only)
1. `release/C73` gets a dated note at its top, in this wording (the DO writes it as here; only the date is the DO's):

   > **Note (1 Dec 2026, release/C291): historical record, not the ownership record.** This Change documents the Dispatcher's original Release implementation: its identity, its first action (raise the PROMOTION) and its boundary. It is **no longer the authoritative ownership record** of the Dispatcher. Current ownership: the Dispatcher actor, its strategy and the judgements that say whether it may act belong to **Controls** (architecture/C290); the GitHub mechanics (tokens, abilities, reads and writes) belong to **Hosting**; **Release** keeps only its own consumer-specific promotion use of the Dispatcher (the workflows and the promotion flow that wire it). The text below is kept as filed, as the history of what was built. Do not read it as saying that Release owns the Dispatcher actor.

   The text of C73 below the note stays exactly as filed.
2. The same pointer on the Change records that restate the Dispatcher's authority and are not history of a build: none found beyond C73; release/C72 (the decision) and release/C93 (event raise) stay as filed, they record what was built.
3. No code moves here. The parts the architecture assessment names (`gather.mjs` to Hosting; the dispatch policy in `raise.mjs` beside its REST calls; `decideRaise` reading the PR envelope) are each a refactor Change in the owner's capability, not this one.

## Carried Cases
None new. The Cases of C73 (T942 to T950) judge sources and behaviour, not the prose of C73.md; the DO runs them all and changes none.

## Effect on the held C265 and C266
Neither changes. Both PLANs are merged and their DOs are held behind npmjs.
- release/C265 (decide from collector content: `decideRaiseFromContent`, consuming the verdicts of demand Act and verify Act) stays a Release Change on the existing code in `05-src/promotion-raise/`. It is exactly the "decision reads content" move the assessment calls for, so nothing in it is undone by the ownership ruling. When the code later moves under Controls and Hosting, it moves as it is built then.
- release/C266 (`judgeOnePromotionPerSource`, one open promotion per collector) is a pure judge; it is a Controls-shaped judgement already, kept in Release's source until the owners move it.
- Their DOs stay held, no scope change, no Case changed. The only edit they may need is a reference: where their text says "release/C73", the DO may add "(owner now Controls, see release/C291)".

## Not in this Change
No WIRE, workflow, ruleset, permission, flag or App change. No file moves. No edit to controls or hosting records (their owners do that). release/C73's ids, Cases and code stay.

## Design: split and overlap
Split: none. Overlap: architecture/C290 (states the ruling; moves nothing), hosting/C212 (role table), controls (receives the record); release/C265 and C266 (held, unaffected).

## Revision 1 (CPO hold on #3604)
The proposed note of item 1 now separates historical ownership from current ownership: C73 documents the original Release implementation and is no longer the authoritative ownership record; Controls owns the Dispatcher actor and strategy, Hosting the platform mechanics, Release its specific promotion use. Documentation only, as before: no code, Case, workflow, flag or permission change.
