# release/C227: the Dispatcher selects the next promotion just in time and requires a verified integration checkpoint

## Reason
CPO handover to the CTO (Owner, 30 Nov): *no promotion without verified integration against current main.* After a promotion lands, the Dispatcher selects the next eligible candidate, makes sure its collector has current main (one SYNC, only when behind), requires integration evidence for exactly that candidate tip and that main, and only then lets the candidate go on through the existing promotion governance. It never approves or merges. This is the PLAN requested in section 11 of the handover. Priority: after the 2 December delivery. No DO, WIRE or activation is asked for here.

## 1. The Dispatcher today, and its gaps
Read from `.github/workflows/dispatcher-raise.yml`, `dispatcher.yml` and `05-src/promotion-raise/` (release/C73, C93):
- **Trigger.** `dispatcher-raise.yml` runs when a pull request into a `kaal/**`, `hotfix/**` or `wire/**` branch is merged (the final step of work); `dispatcher.yml` only on manual start. Nothing runs when a pull request into main merges, so *the slot becoming free* is not an event the Dispatcher sees. (Gap 1)
- **Decision.** `decideRaise` reads one collector: ahead of main, newest merge is an ACT, no promotion open. The seat (`seat.mjs`, capacity 1) lets one raise through. It reads `aheadOfMain` and never asks whether the collector *contains* main. (Gap 2)
- **No SYNC.** SYNCs are raised by hand (Promoting), judged afterwards by `sync verify` (release/CTL38) and `sync act`. The Dispatcher raises PROMOTION drafts and nothing else; its API refuses every write but the creation of a pull request (`makeApi`). (Gap 3)
- **Freshness is judged late.** release/CTL37 judges the PROMOTION pull request (it contains main's tip, and merging yields the tree validated on the head); release/CTL41 judges that the head evidence is of the head. The merge queue (release/C172) runs the full suite on the combined result. These are real integration evidence, but the Dispatcher does not read them, so a candidate is raised before anyone knows it integrates, and evidence of an older main is never named stale by the Dispatcher. (Gap 4)
- **Blocked candidates are visible only as `skip` reasons** in a run's decisions, not as a standing state. (Gap 5)
- **Live only when `KAAL_DISPATCH_RAISE` is `on`**; otherwise a dry run.

## 2. The contract (what the DO builds)
One new pure function, **`decideNext(facts)`** in `05-src/promotion-raise/next.mjs`, beside `decideRaise`, in the same style (facts in, decision out, no read, no write). It does not replace `decideRaise` or `raiseAll`; it is the step before them.
- **Facts.** `main` (tip), `open` (pull requests into main), and per candidate `collector`, `tip`, `order`, `containsMain`, its `sync` (number, state, approved, conflicts) and its `integration` evidence (`candidate`, `main`, `verdict`). The shape is fixed by `facts.mjs` in this folder.
- **Decision.** `wait` (slot taken, or the SYNC is merging), `sync` (collector behind main: raise one), `verify` (contains current main but no evidence for this tip and this main), `hold` (with reason: `sync-awaiting-approval`, `conflict-unresolved`, `integration-failed`, `evidence-unreadable`) or `advance` (hand the candidate to the existing `decideRaise`/raise). `held` lists every blocked candidate with its reason: nothing is skipped silently.
- **Selection.** The candidate is the first by `order`, the existing promotion order, unchanged. A blocked selected candidate keeps the slot decision; the Dispatcher never jumps to the next one, and never synchronizes a waiting candidate (no speculative SYNC).
- **Freshness.** Evidence counts only when its `candidate` is the candidate's tip and its `main` is main's tip now. Main moving, or the candidate's tip moving, makes the evidence stale and the decision `sync` or `verify` again. UNKNOWN, missing or incomplete evidence is `hold`, never success.
- **Idempotency.** Same facts, same decision. An open SYNC for this candidate gives `hold`/`wait`, never a second `sync`. The raise already refuses a promotion carrying the marker of the same head and revision (`raise.mjs`); a SYNC raise reuses that marker idea (`kaal-dispatch-sync: <collector>@<main>`).

## 3. The mandatory integration checkpoint
A new control, **release/CTL46 `verify Integration checkpoint`**, owned by Release, one Intent (new, from the handover). It judges the seven points of section 5 of the handover from facts that already exist and invents no check of its own:
- the collector contains current main, or its SYNC has merged: Hosting's compare read (`app-reads`, hosting/C114);
- integration ran on the combined state: the `verify Sync` check of the SYNC (`sync verify`, bound to the head and the base tip it judged), or for a collector that already contains main release/CTL37 and release/CTL41 plus the merge queue's full suite (release/C172);
- the evidence names the candidate tip and the main tip it was judged against; anything else is stale;
- conflicts: the SYNC body already shows the merge; the checkpoint requires a SYNC whose conflict resolutions are shown as their own diff (see 5).
It is **advisory first** (the rule for new controls), judged by the controls adapter like CTL37/38/41, and gets its flags row from Engineering (release/CTL46 at Promoting). It authorizes nothing: `advance` means *the evidence holds*, not *merge*.

## 4. SYNC reuses what exists
`sync verify` and `sync act` are the SYNC checkpoint and stay exactly as they are (they judge a SYNC into `kaal/`, `hotfix/` or `wire/`, sign `verify Sync` as the Inspector, and put it in front of a person; approval stays off until the Owner turns it on). The Dispatcher adds no judge, no approval and no merge: it decides *whether a SYNC is needed now* and, in stage 2, *raises* it.

## 5. Conflict visibility
The SYNC body states the merge result and, when conflicts were resolved, lists the files with a resolved conflict and shows the resolution as a diff against both parents, so the reviewer separates integration changes from product changes. A SYNC with an unresolved conflict cannot exist (Git refuses to commit it); in `facts` it is `conflicts: 'unresolved'`, which holds. The combined result is verified after resolution by the same `sync verify` and by CTL46.

## 6. Staging and the operational line (what needs the Owner)
- **Stage 1 (this Change's DO, source only, no new permission):** `decideNext`, CTL46, the body format of the SYNC, and a *report* of the decision (the Dispatcher's step summary lists selected candidate, decision and every held candidate with its reason). The Dispatcher still raises only PROMOTION drafts. Nothing installed changes.
- **Stage 2 (needs the Owner, not authorized by the handover):** (a) a trigger when a pull request into main merges (the slot opens): a changed installed workflow, a WIRE; (b) raising the SYNC: a SYNC is a merge commit of main into the collector, which needs contents write on `kaal/**` for the Dispatcher App and a new workflow permission. Both are named here and not assumed. Each comes back as its own proposal and its own Owner go. Until then the SYNC is raised by Promoting as today, on the Dispatcher's `sync` decision.

## 7. Recovery
Every decision is recomputed from facts at each run: no state is kept in the Dispatcher. A lost event is repaired by the next run (the manual start stays). A failed read is UNKNOWN, a `hold`, never a skip. Duplicate runs are safe by T1914.

## 8. Dependencies, by element id
- **Hosting:** hosting/C237 (`listRuns`, `readRunJobs`, `upsertReportIssue`; the first two only if CTL46 reads run history), hosting/C114 reads (compare, pull request facts), already used by review/C8. A SYNC-raise write for stage 2 would be a new Hosting call, to be proposed to Hosting then.
- **Controls:** the controls adapter (`runControl`) and the judge conventions of CTL37/38/41; nothing new from Controls for stage 1.
- **Engineering:** release/CTL46's flags row (engineering/C62's flags.json); no change to the placement lane.
- **Review:** review/C8 (`judgeApproval`) is untouched: approval stays human.
- **Core:** ids C227, T1908 to T1915 and CTL46; the Intent id is claimed by the DO.

## 9. Impact on the 2 December delivery
None. This is PLAN only. It touches no installed workflow, no flag, ruleset, variable, credential, permission or baseline, and the promotion order and the seat stay as they are. Its DO and any stage 2 WIRE come after the 2 Dec delivery and after the check 2 retirement and check 5 soak, and the WIREs travel alone under their own go.

## 10. Cases (RED today)
Executable drafts, red today because `next.mjs` does not exist; the DO renames them unchanged. Each scenario of section 9 of the handover:
- T1908 A, behind main, no conflicts: one SYNC, not promoted.
- T1909 B, conflicts: unresolved holds; resolved advances only with evidence of the combined state.
- T1910 C, already current: no SYNC, evidence still required.
- T1911 D, main changes again: stale evidence is not accepted, reassess.
- T1912 E, SYNC awaiting approval: wait, no bypass.
- T1913 F, failed or unreadable integration: blocked, visible, never success.
- T1914 G, repeated runs: no duplicate SYNC, the selection is kept.
- T1915 H, another promotion active: no speculative SYNC.
A reference implementation (not committed) makes all eight green, so the drafts are consistent. T1916 and later are reserved for the DO (the CTL46 record, the SYNC body format).

## Not in this Change
No DO, WIRE or activation. No change to approval authority, branch protection, merge policy, promotion order, human approval or workflow permissions; no npmjs publication. No parallel promotion mechanism.
