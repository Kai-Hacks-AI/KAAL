# C304 change

## Reason

The Owner asked (2 Dec) that Controls own a maintained npmjs readiness view of the seven strategies against four milestones, Defined, Library, Self-adopted and Proven, verified against repository evidence and not thread reports, and kept through the normal Change process with no extra reporting machinery. The Owner's table was offered as provisional. Checked against main, it differs: Drift is defined and has a library (I45, F245, `drift.mjs`), Ratchet is more than partly defined and is used by Release's CTL19 and CTL20, Assignment is practised but not formalized (the Owner names human, observer, worker and actor apps in use; no record defines them, its architecture is in the open #3605, and the closest delivered judge is trusted steps), and the Dispatch, Approve and Inspect PLANs are in collectors or open PRs, not on main.

## PLAN

The Owner added (2 Dec) that the view lacks Controls' own library, the core beneath the strategies, which is the first row, and that scripts should appear so that BASS is transparent, which is the second table.

1. Record I75, F288, A240 and the Cases T2149 to T2152, plain `.test.mjs`, RED now.
   - T2149 holds the shape: two tables with the Controls library and then the seven strategies in order, the first against the four milestones in order, the second against AGENTS.md, Skill and Scripts (BASS beside the Library column).
   - T2150 holds the cells: each starts with one status from the set; Complete and Partial cite a file path, Planned cites a pull request or a collector, and the rest say why.
   - T2151 holds the evidence: every cited file path exists in the repository, at least ten are cited, and no thread, message or session identifier appears.
   - T2152 holds the head of the view: verified against the repository, kept by the Change that moves a strategy in the same pull request, no separate report or script, library not required for every strategy, atomicity a design principle, what Proven means, no publication authorised.
   - All four run GREEN against a scratch copy of the DO text, and each of the mutations is caught: a column swapped, a row swapped, a Planned cell with no pull request, a status outside the set, a cell with no reason, a Complete cell with no path, a cited path that does not exist, a thread identifier cited, a missing row (the Controls library included), and each sentence of the head removed.
2. `planned-red.json` lists T2149 to T2152. No script, workflow, flag or ruleset change.

## DO

Authorised by this PLAN once approved: `03-architecture/A240-npmjs-readiness/readiness.md` is new, with the corrected first version of the table. Entries leave `planned-red.json` as each Case turns GREEN. Evidence in `change.md`: the package lane GREEN, and the diff holding Markdown, the four executable Cases T2149 to T2152 and a `planned-red.json` record, and no production script, workflow or declaration.

## After this Change (not here)

Each strategy's own Change updates its row in the same pull request (the Routing ACT is the first). The AID contract (#3684) and the SYNC exercise keep priority; this view accelerates nothing.

## Not here

Any script, generator or report, any change to a judge, a lane, a workflow, WIRE, flag, ruleset, promotion or publish, and any claim that Controls is ready to publish.

## DO evidence

- `03-architecture/A240-npmjs-readiness/readiness.md` is new: the Controls library and the seven strategies against Defined, Library, Self-adopted and Proven, and the same eight rows against AGENTS.md, Skill and Scripts. Nothing else changed: no script, judge, workflow, flag, ruleset or Skill text.
- T2149 to T2152 are GREEN and their entries have left `planned-red.json`, which is empty. The package suite passes and Engineering's lane over the tree shows no finding.
- Sufficiency, beyond path existence, was checked by hand on main at the DO: each Complete cell cites the record or the file that is the thing it claims (an Intent and a reference for Defined, the script for Library); each Pending or Unverified cell says what is missing. The Owner's table is corrected where main differs: Drift is defined with a library, Ratchet is partly self-adopted through Release's CTL19 and CTL20, Assignment is practised but not formalized, and the Approve, Inspect and Dispatch PLANs are not on main. The package has no AGENTS.md and is private.
- After the CPO's finding on this pull request, the Controls Skill is Partial, not Complete: existence is not completeness, and the SYNC exercise has found improvements still to make (Actors and strategies, granularity guidance, verdict composition, UNKNOWN and reuse).
- Open pull requests that would move a row are named in its cell (#3458, #3481, #3679, #3684); the Change that merges one updates the row in the same pull request.

## Amendment 1 (2 Dec): the cells reconciled with the promotion base

The CPO's review of the promotion (#3733, 2 Dec) accepted the concept and the architecture and found the cells stale against what merged to main after the view was written: Dispatch C294 (#3661) delivered the decision library, Routing C298 (#3693) delivered the guidance a consumer adopts it by, and Release C267 (#3695) turned CTL20 into a plain preventive control. This amendment reassesses the affected cells against the repository at main `065c54ef`, and changes `readiness.md` and this record only:

- **Dispatch:** Defined is Complete (I69, A231); Library is Partial (`dispatch.mjs` is on main, the shared Job library C303 is merged only into the collector kaal/controls/actor-job-contract); Self-adopted stays Pending, because KAAL's own Dispatcher runs its own script and not the library and Release's adoption (C302) is not on main; the Skill is Partial and the scripts are a decision function with no runnable helper.
- **Routing:** Self-adopted is Partial: the guidance for a consumer is on main (C298), no consumer uses the judge on main.
- **Ratchet:** Self-adopted stays Partial, now citing C267: CTL20's end at zero is exercised. It is one consumer on its own findings, not the library judging Cases.
- **Drift, Approve and Inspect:** the references are corrected (#3458, #3711 and #3679 are merged only into their collectors).
- **No row is Proven.** The head of the view now says that a Complete cell says the thing exists and is what it claims, that delivering a library or guidance for a consumer does not make a row Proven, and that the Cases check shape and path existence only and cannot judge sufficiency, which stays with review.
- **Kept as it was:** the ACT (`act.md`) and its outstanding individual assessment of the Skill cells of Ratchet, Drift and Routing; the head now names that too. The Controls row is unchanged: no AGENTS.md, and the package is private.

The CPO's further review (#3733, 2 Dec) adds three corrections, made here:

- **Skill cells:** the Skill cells of Ratchet, Drift and Routing said Complete while the ACT records their individual assessments as outstanding. They are Unverified until sufficiency is assessed: file existence does not establish completeness.
- **ART as a follow-on obligation:** F288 and the Cases T2149 to T2152 list seven strategies (and the Controls library row). ART (Accept RED, Reduce RED, Terminate RED, C323, #3729) is the fifth Control Strategy by the Owner's decision. When it is on main, its own Change extends F288, A240's `readiness.md` and T2149 (and T2150 to T2152 where they enumerate) in the same pull request as the Change that moves its row. ART's implementation is not pulled into C304, and no row for it is added here.
- **Scope:** the promotion adds four executable Cases (T2149 to T2152) and a `planned-red.json` record, together with Markdown (the Change records, the requirement, the architecture and `readiness.md`). It changes no production script, workflow, flag, ruleset or declaration, and no runtime behaviour. The earlier wording that the diff is Markdown only is withdrawn.

T2149 to T2152 are unchanged and GREEN. No publication or WIRE is authorized.
