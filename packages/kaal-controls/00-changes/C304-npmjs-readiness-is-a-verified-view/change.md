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

Authorised by this PLAN once approved: `03-architecture/A240-npmjs-readiness/readiness.md` is new, with the corrected first version of the table. Entries leave `planned-red.json` as each Case turns GREEN. Evidence in `change.md`: the package lane GREEN, and the diff holding Markdown and Change files only.

## After this Change (not here)

Each strategy's own Change updates its row in the same pull request (the Routing ACT is the first). The AID contract (#3684) and the SYNC exercise keep priority; this view accelerates nothing.

## Not here

Any script, generator or report, any change to a judge, a lane, a workflow, WIRE, flag, ruleset, promotion or publish, and any claim that Controls is ready to publish.
