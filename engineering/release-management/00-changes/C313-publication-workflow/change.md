# release/C313 PLAN: publication workflow

## Reason
Owner (2 Dec, second review pass, section 3): Release owns the PLAN for identifiable, frozen release candidates; independent qualification against the candidate; evidence of equivalence between the qualified and the published artifacts; explicit Owner authorization before publication. The first publication remains manual. Earlier decisions it must carry: tag, release, npmjs (30 Nov); the real tag `@kaihacksai/<name>@<version>` created only by the Publisher App; RC and stable from the **same commit**, the prerelease version stamped at publish and never committed (2 Dec, option 1); dist-tags `next` for candidates and `latest` for stable; the Owner approves through the npmjs staged publish (KHAI CVI concept); the CPO condition that the same source commit does not alone prove build equivalence. This PLAN joins them into one workflow and one gate order. It authorizes planning only.

## The workflow, in the order it runs
| # | Step | Moves | Evidence it leaves | Who may do it |
| --- | --- | --- | --- | --- |
| 1 | **Freeze** a candidate | main commit X is named the candidate for `<name>@<version>` | the protected tag `@kaihacksai/<name>@<version>-rc.N` on X (immutable: C255 rules) | the Publisher App only (C256 entitlement) |
| 2 | **Build and verify** the candidate | tarball built from X with the version stamped `<version>-rc.N`, not committed; installed offline in a scratch project | tarball digest D1, file list, version, dependencies | automated workflow, dispatched from main |
| 3 | **Stage** under `next` | the verified tarball is staged in npm | the staged object bound to D1 | the Owner dispatches the staged publish (KHAI CVI: only the Owner) |
| 4 | **Owner approves** the candidate on npmjs | the RC becomes installable under `next` | the approval record on npmjs | the Owner |
| 5 | **Independent qualification** | the distributed RC is installed from npmjs and trialled by someone other than its author (independent trial #2933 for Controls) | a report bound to the tag, the version and D1 | an independent actor, never the package's author |
| 6 | **Repeat** from 1 with the next `-rc.N` on a corrected commit, until step 5 succeeds | | | |
| 7 | **Equivalence** of final and qualified | the final build from the **same commit X** (version `<version>`) is compared with the qualified RC build | a file-by-file digest list showing every file equal except the version metadata (package.json, lockfile where applicable) | a Control, not a person |
| 8 | **Owner authorizes** the final | explicit authorization bound to the tag and the equivalence evidence | the Owner's words in the staged-publish dispatch | the Owner |
| 9 | **Publish** stable under `latest` from the staged tarball | | the tag `@kaihacksai/<name>@<version>` equals the published version | the Publisher App creates the tag; the Owner approves the staged publish |
Publishing entitlement (who may create a tag: ruleset and App) stays apart from release consent (steps 4 and 8: the Owner). Neither implies the other.

## Contracts, and where they belong
- **Judgement is reusable Controls, composed by Release.** Four judgements: *candidate is frozen* (tag exists on a main commit, protected, immutable), *qualification evidence is bound* (report names the tag, version and digest D1 and its author is not the package's author), *equivalence* (steps 7: every file equal except version metadata), *authorization is bound* (the Owner's go names the tag and the equivalence evidence). Verdicts follow the rule that missing evidence is UNKNOWN and UNKNOWN never authorizes. The shared judges (equivalence, binding) belong to Controls as small Controls; Release owns the composition, the policy and the wiring. Whether the judgement shapes exist yet is read from Controls, not assumed.
- **Mechanics** (git tag creation, npm staging, reading the registry, tarball handling and the OS) only through Hosting.
- **Equivalence is demonstrated, not claimed.** Same commit is necessary but not sufficient (CPO): the build must be reproducible enough that two builds from X differ only in version metadata. If it is not, the first Case to be red is the reproducibility of the build, and that is a defect before it is a publication problem.
- **The first publication is manual** by the Owner (clears `private`). The workflow's later automation never publishes without steps 4 or 8.

## Bootstrap RC per package (CPO and Owner direction, 2 Dec, comment on #3707)
One initial **bootstrap RC** publication per package may establish the common automated publication route, with KHAI CVI as the reference. The first users are the packages renamed by release/C312 (Core, Testing), so that their consumers can qualify against the renamed RC without a stable publication (RC-first consumption, where feasible). The bootstrap RC runs steps 1 to 5 above for that package and nothing beyond: it never reaches steps 7 to 9, so no stable (`latest`) exists because of it. Each bootstrap RC is the first publication of its package and therefore manual by the Owner, with the Owner's own authorization for it; after the route is proven the same steps run automated, still with the Owner's approval of the staged tarball. **This PLAN authorizes no publication.** Which package goes first, and whether the Controls trial #2933 uses the same route, are Owner decisions.

## Reconciliation with what exists
| Existing | Role here | Status |
| --- | --- | --- |
| release/C254 (judge reads lists) | prerequisite of C255; promotion queue unchanged; amendment #3698 settles T1983, SYNC #3696 parked | in collector `kaal/release/publishing-judge` |
| release/C255 (ruleset source: four rules, `@kaihacksai/*@*`, empty bypass) | protects the tags of step 1; the old ruleset stays until the replacement is verified | PLAN #3690 merged into its collector; no DO |
| release/C256 (Publisher App as sole bypass) | the entitlement of steps 1 and 9 | planned, not drafted |
| controls/C304 (readiness view, closed PR #3687, collector `kaal/controls/npmjs-readiness`) | per-strategy readiness feeding the gate "all seven strategies meaningfully self-adopted"; not a publication step | Controls owns; read, never copied |
| independent trial #2933 | step 5 for Controls on a frozen RC | open |
| strategy self-adoption (incl. Release Dispatch adoption C302) | a gate before the first publication of Controls, not part of this workflow | outstanding |
| package scope alignment (release/C312) | package names must be `@kaihacksai/*` before any tag names them | in planning |

## Open decisions (Owner) and one risk to accept before any Wiring
1. **Publisher App's update/delete authority.** The App is the sole bypass actor for `@kaihacksai/*@*`; a bypass actor can also update or delete a tag unless the rules are narrowed. This effective authority needs the Owner's explicit risk acceptance **before any Wiring**; this PLAN does not assume it.
2. Whether step 5 may be one independent trial per package or one per release train.
3. The `next` dist-tag stays as chosen unless the Owner says `rc`.
4. Where the qualification report and equivalence evidence are kept (in the repository by Change, as other evidence, not in a chat).
5. How the staged-publish authorization names the tag and digest (the format is Release's to propose, small and unfixed).

## Cases (drafts, RED today)
- T2103: a candidate tag on a commit not on main is refused; a tag whose version differs from the stamped version is refused.
- T2104: two builds from one commit with different stamped versions differ only in version metadata; one extra differing file is named in the verdict.
- T2105: an authorization that names a different digest than the evidence is UNKNOWN, not PASS; missing qualification evidence is UNKNOWN.
- T2106: a qualification report whose author is the package's author is refused.
Ids provisional until the DO.

## Order
This PLAN, then (not authorized) separate Changes by demand: the judgement Controls (Controls), the equivalence Control and the composition (Release), the workflow itself (Release with Hosting). Promotion queue unchanged and strictly sequential; C254 and C255 stay ahead of anything that needs the real-tag ruleset.

## Not in this Change
No DO, publication, tag, ruleset, WIRE, App change, flag change, activation or private-flag change. The first publication remains manual by the Owner.
