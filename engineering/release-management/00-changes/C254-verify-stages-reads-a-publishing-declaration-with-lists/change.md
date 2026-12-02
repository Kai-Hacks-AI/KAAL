# release/C254: verify Stages reads a Publishing declaration with lists (prerequisite of release/C255 and release/C256)

## Reason
The tag ruleset `40 - publishing` is to carry the rules of the legacy `old publishing` (creation, update, deletion, non_fast_forward; step S6, release/C255) and, after that, guard real release tags `@kaihacksai/*@*` with one Publisher App as its only bypass actor (release/C256; Owner, 30 Nov: "I am ok with a publisher app"; "tags are protected"; "tag -> release -> npmjs"). Today the Publishing part of `verify Stages` reads one `target`, one `rule` and an empty bypass list, so it cannot judge a declaration with more. As in release/C247, `verify Stages` runs the base judge over the candidate's own `stages.json`, so the judge must learn the lists first, alone, before any file uses them (Owner decision on #3491: "prepare the judge first through a separate Change. No admin bypass").

## The contract
In `05-src/stages/judge.mjs`, the Publishing block reads:
- the patterns as `publishing.targets ?? [publishing.target]`, each `refs/tags/<pattern>`, and requires the source's include list to be exactly that list, in order;
- the rule types as `publishing.rules ?? [publishing.rule]`, and requires the source's rule types, sorted, to equal them, sorted;
- the bypass actors as `publishing.bypass ?? []`, and requires the source's `bypass_actors` to equal them exactly (entries are the literal objects of the ruleset source: `actor_id`, `actor_type`, `bypass_mode`).
A declaration with only `target` and `rule` is judged exactly as today. Nothing else in the judge changes: not the branch rulesets, Developing, the findings' wording for the single forms, or the `check` they name. No declaration, ruleset source, `controls.md` row or other Case changes; `stages.json` and `publishing.json` stay as on main.

## Equivalent protection
Nothing is weakened. For the declaration on main the output is identical. A source holding fewer or more patterns, rules or bypass actors than declared fails: with the unchanged finding "the tag pattern is not the agreed one" for patterns; for a declared `rules` list with "the rules must be <the declared list>" (a declaration with only `rule` keeps "the only rule must be <rule>"); for a declared `bypass` list with "the bypass list is not the declared one" (a declaration without `bypass` keeps "the bypass list is not empty").

## Carried Cases
None change. The Cases of 05-src/stages, wiring/rulesets, C35, C66, C168 and C247 run before and after; all must pass unchanged.

## Cases (executable drafts, RED today)
- T2006: a declaration with `targets: [trial-*@*, @kaihacksai/*@*]` is passed by the judge when the source holds both patterns in that order, and fails with "the tag pattern is not the agreed one" when the source holds only the first. Red: the judge reads `target` only.
- T2007: a declaration with `rules: [creation, update, deletion, non_fast_forward]` is passed when the source holds those four in any order, and fails when one is missing or another is added. Red: the judge reads `rule` only.
- T2008: a declaration with `bypass: [{ actor_id: 4242, actor_type: "Integration", bypass_mode: "always" }]` is passed when the source's `bypass_actors` equals it, and fails when the source holds none or another actor; a declaration with no `bypass` still demands an empty list. Also: `judge.mjs` holds the three reads above and the branch rulesets still read their `targets ?? [target]`. Red: the judge demands an empty list always.

## Order
PLAN, DO and ACT into the collector `kaal/release/publishing-judge`, then SYNC and promotion at the CPO's timing. release/C255 and release/C256 start from main after that promotion.

## Not in this Change
No tag pattern, rule, bypass actor, ruleset source, declaration, App, WIRE, import or admin bypass.

## Amendment 1 (CASE DISCIPLINE: a carried Case changes, PLAN first)
**Found by:** the SYNC of main into this collector (#3696, parked as a draft). release/T1983 (release/C247, on main via #3523) asserts the literal source line `` `refs/tags/${publishing.target}` `` in `judge.mjs`. This Change replaces that line, so T1983 goes red on the merge while both sides were green on their own base. The "Carried Cases: None change" statement above was wrong for this one Case.

**What changes, narrowly:** only T1983's third assertion (Publishing). It stops asserting the old literal and asserts the new read, so it keeps proving what C247 meant: Publishing is read through its declaration and does not take the branch parts' `targets`. New assertion text: `(publishing.targets ?? [publishing.target]).map((t) => \`refs/tags/${t}\`)`. The Promoting assertion (`["Promoting", [promoting.target]]`) and the parts assertion stay as they are. The Case's title is adjusted to say Publishing reads its own `targets ?? [target]` (the declaration of release/C254). No other Case, no judge line, no declaration and no ruleset source changes.

**Order:** this amendment (PLAN) into the collector, then the DO into the collector edits T1983 as above, then the collector's SYNC from main (#3696) can go green, then promotion in the unchanged queue order. The DO also runs the Cases of 05-src/stages, C35, C66, C168, C247 and C254 on the merged tree before and after.

**Equivalent protection:** T1983 still fails if Publishing no longer reads its target through its declaration or if Promoting changes; T2006 to T2008 prove the list behaviour. Nothing is weakened.

**Not in this amendment:** no DO, no judge, ruleset, WIRE or promotion change.
