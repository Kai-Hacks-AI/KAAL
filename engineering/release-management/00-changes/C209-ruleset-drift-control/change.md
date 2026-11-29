# release/C209: a ruleset drift control, detective first

## Reason
Nothing compares the live GitHub rulesets with what the repository declares. `verify Stages` judges only the declaration files against the stage declaration (repo-internal). The drain of the old rulesets, and every hand step of Kai's, needs a check that the live state is what was meant. Drift exists today: the declared `30 - promoting` carries a merge queue rule and the live one has none. Kai's go (29 Nov): detective control first, own small Change, wiring options for Kai to choose. Controls plans the library strategy `drift` and `judgeDrift` (pure, over facts); this Change is the first instance and supplies the facts.

## The contract
- **Reader.** `read-live.mjs`: GET only (list, paginated, then one GET per ruleset id, since the list holds no rules). An injected `fetchJson`; no write method exists in the module. Any non-success, a missing or truncated page, a detail read that fails or a response of an unexpected shape is a problem with its cause. No token handling: the caller supplies the transport.
- **Canonical form.** `canonical.mjs`: name, target, enforcement, `conditions.ref_name` (include and exclude sorted), `bypass_actors`, `rules` by type (required status checks sorted by context, parameters with sorted keys). Live-only keys (id, node_id, _links, created_at, updated_at, source, source_type, current_user_can_bypass) are ignored. A live rule or parameter the declaration does not name is a finding.
- **The pin is a record in the repository, not on the ruleset.** A GitHub ruleset has no description or metadata field and its name is fixed by the stage judge, so it cannot carry a pin. A file on `main`, `engineering/release-management/05-src/wiring/rulesets/pins.json`, maps each ruleset name to the commit sha of the declaration it was applied from, and is updated in the same step as the hand change. Legacy rulesets the drain removes are listed there under `legacy`, not pinned.
- **Facts supplied to `judgeDrift`:** live canonical, canonical declaration at the pin, canonical declaration on `main`, the pins, the read problems, the legacy list. Verdicts: PASS, OUTDATED (detective, passes), DRIFT (preventive blocks), UNKNOWN (cause named). The set-level census reports a live ruleset with no declaration and not legacy, and a declared ruleset that is not live.
- **Modes.** Detective (advisory): reports, exits 0. Preventive: exits 1 on DRIFT and UNKNOWN. The mode comes from `flags.json`, never from the caller. Nothing is activated in this Change.
- **Read-only.** The control never changes a ruleset.

## Wiring options (for Kai to choose; none is wired by this Change)
1. **On demand after every hand step** (recommended first): Release runs the control with its own session token after each step of the drain and reports the result with the step. No standing credential, nothing installed.
2. **Daily audit**: a scheduled workflow reads the live set and reports; a finding makes the run red. Needs an App credential with repository Administration: read (`GITHUB_TOKEN` cannot read rulesets). A new App under the standard `vars.KAAL_APP_<NAME>_ID` and `secrets.KAAL_APP_<NAME>_KEY`; its creation is a hand step of Kai's.
3. **CI check on pull requests that touch a declaration or `pins.json`** (Kai's example 2): preventive only for a live ruleset that differs from its pinned declaration; a pin behind `main` passes with a detective OUTDATED finding. Needs the same App credential. Preventive activation is a separate Owner go.
Combination proposed: 1 now, 2 when the App exists, 3 later with its own go. A WIRE for 2 or 3 is a later Change.

## Cases (executable drafts, RED today; the DO renames them to `.test.mjs` unchanged)
- T1842: canonical form ignores live-only keys and key order, and a live rule the declaration lacks is a difference.
- T1843: the reader uses GET only, paginates, reads each detail, and records a failed list, a failed detail and a truncated page as problems.
- T1844: live equal to the pinned declaration is PASS; a live ruleset without the declared merge queue is DRIFT naming it (the real gap of `30 - promoting`).
- T1845: pin behind `main` with live equal to the pin is OUTDATED and passes; with live different it is DRIFT.
- T1846: a read problem, a missing pin and an unresolvable pin are UNKNOWN with the cause, never a pass; the census names a live undeclared ruleset (unless legacy) and a declared ruleset not live.
- T1847: detective mode exits 0 on DRIFT and UNKNOWN and reports them; preventive mode exits 1; the mode comes from the flag entry.

## DO
`read-live.mjs`, `canonical.mjs`, the adapter to `judgeDrift` and the CLI under `05-src/ruleset-drift/`, the pins file with the six declared rulesets and the legacy list, and the Cases renamed. The DO waits for Controls' `judgeDrift` to be on `main`; until then the instance adapter has nothing to call and the PLAN stays unmerged on the collector.

## Not in this Change
No workflow, App, secret, flag activation, ruleset change or WIRE. The drain steps stay Kai's hand steps, each followed by a run of this control.
