# release/C313 PLAN: publication workflow

## Reason
Owner (2 Dec, second review pass, section 3): Release owns the PLAN for identifiable, frozen release candidates; independent qualification against the candidate; evidence of equivalence between the qualified and the published artifacts; explicit Owner authorization before publication. The first publication remains manual. Earlier decisions it must carry: tag, release, npmjs (30 Nov); the real tag `@kaihacksai/<name>@<version>` created only by the Publisher App; RC and stable from the **same commit**, the prerelease version stamped at publish and never committed (2 Dec, option 1); dist-tags `next` for candidates and `latest` for stable; the Owner approves through the npmjs staged publish (KHAI CVI concept); the CPO condition that the same source commit does not alone prove build equivalence. This PLAN joins them into one workflow and one gate order. It authorizes planning only.

## The workflow, in the order it runs
| # | Step | Moves | Evidence it leaves | Who may do it |
| --- | --- | --- | --- | --- |
| 0 | **Pre-publication trial** of the packed artifact | an independent actor installs the tarball packed from the frozen commit in a scratch project and trials it; for Controls with every applicable strategy meaningfully self-adopted | a report bound to the tag, version and digest D0 | an independent actor, never the package's author |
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

## Maturity states, and the one-time bootstrap RC (Owner, third review pass)
Four states are kept apart: **(1) main delivery**, **(2) consumable release candidate** (frozen, built, verified, approved by the Owner on npmjs under `next`), **(3) stable published package** (qualified, equivalent, Owner-authorized, under `latest`), **(4) consumer adoption**. A boundary needs the minimum state it actually uses: a consumer that only has to qualify against a package needs (2), not (3), and no boundary needs (4) of another consumer.

**The bootstrap RC is explicit.** It is published only after step 0 has succeeded (quality close to stable). For each package there is **one** initial bootstrap RC publication. It is manual by the Owner (the first publication of the package; clears `private`) and the Owner's own authorization for it is required; it establishes the common reusable route (KHAI CVI is the reference, below). It runs steps 1 to 5 for that package and **stops**: it never reaches steps 7 to 9, so no `latest` exists because of it. Every later publication of any package uses the **same reusable route**, automated, still with the Owner's approval of the staged tarball; no package gets its own mechanism. A bootstrap RC is a consumable RC (2), not a qualified stable release (3): the first is evidence of the route and a candidate for qualification, the second is the result of qualification, equivalence and authorization.

**Evidence is bound to the artifact, not to a package name.** Every qualification report, equivalence list and authorization names the tag `@kaihacksai/<name>@<version>` and the tarball digest of that package. A **release-train trial** may qualify several packages at once, but only if its evidence names each package's artifact (tag and digest) separately; evidence that names the train alone qualifies nothing.

**No circular prerequisite, and no lowered readiness (Owner decision, 2 Dec, on #3709).** An RC is published **only when its quality is close enough to a stable release**; the bootstrap is not grounds to lower readiness. **Before any publication, independent trials run on the packed artifact of the frozen commit** (the tarball produced from the tag, installed in a scratch project by an actor who is not the package's author), not on a distributed RC. For Controls the pre-publication readiness target stays **meaningful self-adoption of every applicable strategy** (the set is the one Controls' readiness view lists, not a number fixed here: ART extends the portfolio, and readiness covers whatever strategy set applies); it precedes the bootstrap RC, so the earlier gate is not circular: the trial that satisfies it (#2933) uses the packed artifact, which needs no npmjs. Once published, the **distributed RC is qualified again** (installed from npmjs under `next`), and distributed RC qualification, artifact equivalence and the Owner's explicit authorization **remain the gates for stable**. This replaces the earlier proposal in this PLAN (self-adoption gating only the stable release); the packed-tarball alternative is adopted.

**KHAI CVI pattern, as read from its repository (`Kai-Hacks-AI/KHAI`, `publish-khai-cvi.yml`, `packages/khai-cvi`):** one tag per version `@kaihacksai/khai-cvi@<version>` (RC `-rc.N`), checked by a strict pattern; the package version must equal the tag; the workflow is dispatched by hand from main, the tag's commit must be an ancestor of that main commit; it builds from the tagged commit, regenerates `tokens.css` and fails on any diff, packs, installs the tarball offline into a scratch project and checks version, no dependencies and the required files; the dist-tag is derived (stable `latest`, RC `next`); it never publishes directly: `npm stage publish` of the verified tarball runs only when the Owner dispatches it (actor and triggering actor `kaihacksai`). KAAL reuses this and differs in three places: the version is stamped at publish (same commit for RC and stable), the tag is created only by the Publisher App behind the C255 ruleset, and qualification and equivalence are Controls.

## Publisher App: separating creation from update and deletion (#3507 residual authority)
Owner: #3507's residual authority is not accepted; establish whether protected-tag creation can be separated from update and deletion. **Finding, from GitHub's documented ruleset semantics (to be verified on a non-release pattern before any reliance; nothing was changed):** a bypass actor bypasses only the ruleset it is listed in; rulesets layer and each applies on its own. So separation is possible with **two rulesets on the real-tag pattern**: one holding only `creation` with the Publisher App as its bypass actor (entitlement), one holding `update`, `deletion` and `non_fast_forward` with an **empty** bypass list (immutability). The App can then create a tag and can never move or delete it; nobody else can create. The cost: it changes the declared shape (one Publishing ruleset becomes three: the trial tags with four rules, the real tags immutable, the real tags creation-only), so release/C255 (merged PLAN, one ruleset holding the four rules on both patterns, empty bypass) and release/C254's judge (one Publishing declaration with lists) need a narrow amendment before C256 if the Owner chooses this. If it is not chosen, the residual authority remains and needs compensating Controls for the Owner's explicit risk acceptance: a detective Control that compares every `@kaihacksai/*@*` tag with the digest recorded at its release (any moved or deleted tag is UNKNOWN or FAIL, never PASS) and an alert on any tag event not created by the workflow run. No Wiring of the Publisher App until the Owner decides.

## Reconciliation with what exists
| Existing | Role here | Status |
| --- | --- | --- |
| release/C254 (judge reads lists) | prerequisite of C255; promotion queue unchanged; amendment #3698 settles T1983, SYNC #3696 parked | in collector `kaal/release/publishing-judge` |
| release/C255 (ruleset source: four rules, `@kaihacksai/*@*`, empty bypass) | protects the tags of step 1; the old ruleset stays until the replacement is verified | PLAN #3690 merged into its collector; no DO |
| release/C256 (Publisher App as sole bypass) | the entitlement of steps 1 and 9 | planned, not drafted |
| controls/C304 (readiness view, closed PR #3687, collector `kaal/controls/npmjs-readiness`) | per-strategy readiness feeding the gate "every applicable strategy meaningfully self-adopted" (the set is read from the view, not hardcoded); not a publication step | Controls owns; read, never copied |
| independent trial #2933 | step 5 for Controls on a frozen RC | open |
| strategy self-adoption (incl. Release Dispatch adoption C302) | a gate **before RC publication** of Controls (step 0 and the readiness target), not only before stable; the applicable strategy set is read from the readiness view, not fixed at seven | outstanding |
| package scope alignment (release/C312) | package names must be `@kaihacksai/*` before any tag names them | in planning |

## Open decisions (Owner) and one risk to accept before any Wiring
1. **Publisher App's update/delete authority.** The App is the sole bypass actor for `@kaihacksai/*@*`; a bypass actor can also update or delete a tag unless the rules are narrowed. This effective authority needs the Owner's explicit risk acceptance **before any Wiring**; this PLAN does not assume it.
2. Whether step 5 may be one independent trial per package or one per release train.
3. The `next` dist-tag stays as chosen unless the Owner says `rc`.
4. Where the qualification report and equivalence evidence are kept (in the repository by Change, as other evidence, not in a chat).
5. How the staged-publish authorization names the tag and digest (the format is Release's to propose, small and unfixed).

## Cases (drafts, RED today)
- T2228: a candidate tag on a commit not on main is refused; a tag whose version differs from the stamped version is refused.
- T2229: two builds from one commit with different stamped versions differ only in version metadata; one extra differing file is named in the verdict.
- T2230: an authorization that names a different digest than the evidence is UNKNOWN, not PASS; missing qualification evidence is UNKNOWN.
- T2231: a qualification report whose author is the package's author is refused.
Ids provisional until the DO.

## Order
This PLAN, then (not authorized) separate Changes by demand: the judgement Controls (Controls), the equivalence Control and the composition (Release), the workflow itself (Release with Hosting). Promotion queue unchanged and strictly sequential; C254 and C255 stay ahead of anything that needs the real-tag ruleset.

## Not in this Change
No DO, publication, tag, ruleset, WIRE, App change, flag change, activation or private-flag change. The first publication remains manual by the Owner.
