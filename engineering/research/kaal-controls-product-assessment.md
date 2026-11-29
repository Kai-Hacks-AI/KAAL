# KAAL Controls — Independent Product Assessment

> **Status:** Independent product assessment commissioned by the CPO for CPO review and Owner decision. This document is **not** a PLAN, a Definition, a backlog entry, or an authorization to implement changes. It modifies no controls, Cases, workflows, flags, rulesets, or product code.

---

## 1. Executive assessment

**Are we building the right Controls product?** **Yes in its foundational core; not yet in its surface model, strategy architecture, or standalone packaging.**

KAAL Controls gets the hardest conceptual things right. Its four-type taxonomy (**directive**, **preventive**, **detective**, **corrective**), its epistemic discipline (*"a claim is no stronger than what has been observed"*, *"unknown never passes"*), its pure-function separation of judgment from platform I/O, and its fail-closed ratchet filter are genuinely differentiated and valuable. An agent that reads `skills/kaal-controls/SKILL.md` immediately reasons more rigorously about safeguards than standard engineering guidance allows.

However, as the package grew rapidly across 37+ Changes on `main` and 3 active unpromoted Changes (`C187`, `C220`, `C222`), **four structural problems** have emerged that will hurt both internal coherence and external adoption if not corrected while the product is still evolving:

1. **Fragmented operational vocabulary and contradictory core models.** The package currently teaches two incompatible status models (a 4-level cumulative maturity ladder in `declaring-controls.md` / `judging-status.md` vs. 4 independent boolean facts in `adapter.md`, plus 6 facts in `demand-evidence.mjs`) and four overlapping vocabularies for operational mode (`detective`/`preventive` at stations, `detective`/`preventive`/`ratchet` in `judgeMode`, `preventing`/`advisory`/`stopped` + legacy `on`/`off` in `flags.json`/`stamp.mjs`, and `pinned`/`audit`/`correcting` in unpromoted `drift.md`).
2. **Non-composable, uneven strategies.** The declaration schema restricts a control to a single scalar `strategy:` (`ratchet`, `drift`, or `tdd`), forcing `tdd` (`C222`) to absorb ratchet fields under `allows: [accepted]` rather than composing strategies. Meanwhile, **soak** is not modeled as a strategy at all, yet `stamp.mjs` silently enforces an undocumented prior-advisory-run rule (`unproven-preventing`).
3. **Broken discoverability and undocumented machinery.** `SKILL.md` omits links to `adoption.md` (on `main`), `drift.md` (`C187`), and `tdd.md` (`C222`). `adapter.md` instructs adopters to run `scripts/flag-status-command.mjs`, which `package.json` explicitly excludes from publication as a deprecated shim. Six core scripts (`verify-adapter`, `verify-delivery`, `verify-record`, `demand-record`, `demand-evidence`, `recognize-adapter`) have zero documentation in `SKILL.md` or `references/`. Controls' own `CTL1–CTL5` remain `status: implemented` (never running), and `judgeSelf` treats test-file presence (`c.tests.length > 0`) as `tested: true`.
4. **Accidental KAAL coupling blocks external adoption.** Despite `controls/N8` and `engineering/F109`, an independent external adopter cannot declare controls using their own pipeline stages (`find-controls.mjs` rejects any station outside KAAL's 7 internal stations: `Developing`, `Collecting`, `Integrating`, `Hotfixing`, `Wiring`, `Promoting`, `Publishing`), must invent KAAL `<capability>/I<n>` Intents, and receives KAAL-specific scripts (`demand-record.mjs` checking `pr.capability`, `lib/judge-self.mjs` hardcoding `14-operations/controls/CTL`).

None of these are fatal. All are fixable now—before external publication—by unifying the conceptual model around a small number of orthogonal primitives.

---

## 2. Assessment scope and revisions

**Primary scope:** `packages/kaal-controls` in `Kai-Hacks-AI/KAAL`, plus its adoption in `engineering/` and `.github/workflows/`.

### Revisions assessed

| Branch / Ref | Commit SHA | Status | Role in assessment |
| --- | --- | --- | --- |
| `main` | `3da15af6f808f3e7f6f7404bed6d896cf610bc05` | Promoted baseline | Primary product assessed (30 Intents, 37 Changes, 5 CTLs, 7 references, 23 scripts + 7 `scripts/lib/` modules) |
| `origin/kaal/controls/no-kaal-dependency` (**C220**) | `774412eff2c4c88eac64660381020d22abbaebd1` | **PLAN** (merged to collector, unpromoted; DO gated on C57) | Controls package independence: removes `kaal-testing` devDependency and package-local lane |
| `origin/kaal/controls/tdd` (**C222**) | `78bb2a62c077c1b498211ac6b7cb8c448df8ccad` | **DO complete** (no ACT yet, unpromoted) | TDD strategy (`strategy: tdd`, `tdd.mjs`, `references/tdd.md`) and common allowed-RED judge |
| `origin/kaal/controls/drift` (**C187**) | `1780523bae9e3b429adc65152e54a721edbb17be` | **ACT complete** (unpromoted) | Drift strategy (`strategy: drift`, `drift.mjs`, `references/drift.md`) |
| `origin/kaal/change/planned-red` (**Change C272**) | `c8ffe239dba3da0833cf5e72d5c0fe33cce905cc` | **ACT complete** (unpromoted) | `kaal-change/planned-red@1` contract, `change/CTL12`, `packages/kaal-change/lib/planned-red.mjs` |
| `origin/kaal/engineering/placement-lane` (**Engineering C57**) | `2a14a54ae495d71f1f37e5786d07d7b49c8a33ac` | **ACT complete** (unpromoted) | Moves placement lane to `engineering/placement/lane/`; reads per-Change `planned-red.json` |
| **Engineering B2** | No standalone backlog file; recorded in `C57/act.md` (`2a14a54`, line 19) | **Backlog item** (unstarted) | Planned convergence of `engineering/placement/lane` onto Controls' `judgeAllowedRed` |
| `origin/kaal/research/ratchet-understanding` (`research/E1`) | `c4373ec5d2d35a281d232be03a6d9828ed332e7a` | Historical ACT (unpromoted) | Checked for prior ratchet research context |

All findings below distinguish what is observed on `main` from what is in unpromoted collectors.

---

## 3. Findings across the five assessment dimensions

### Classification legend

- **Design flaw:** The product concept or design needs correction.
- **Delivery gap:** A recognised capability has not yet been delivered.
- **Unrecognised gap:** A necessary capability appears absent from the design and backlog.
- **Learning:** An insight worth carrying into other KAAL capabilities.

---

### Dimension 1: Product concept

The core concept in `packages/kaal-controls/skills/kaal-controls/SKILL.md` is crisp and well-grounded: four orthogonal control types defined by what happens when a rule is broken, independence between types, and calibrated claims bounded by observation. The flaws below arise where the rest of the package departs from or leaves underspecified this core concept.

#### F1.1 — No decision criteria for control granularity or splitting

- **Finding:** Neither `SKILL.md` nor any reference document explains how an agent decides when a concern deserves its own control versus remaining part of an existing control, or whether a preventive gate wrapping a detective check should be declared as two separate `CTL` files or as one `CTL` with a preventive station mode.
- **Evidence:**
  - `skills/kaal-controls/SKILL.md` (lines 27–28) states *"A gate that requires a detective control's result joins the two. The detective control still only reveals... Judge each by its own type, and name every type a combination holds."*
  - In practice, KAAL itself splits these inconsistently: `engineering/release-management/04-controls/` pairs detective + preventive controls (`CTL2-analyze-vulnerabilities` + `CTL5-gate-analyze-vulnerabilities`, `CTL19-verify-triggers` + `CTL20-gate-verify-triggers`), whereas `references/enforcing-controls.md` (line 3) says *"A control may differ in mode from its type at another station"* and `controls/I15` frames *"one check, three modes"*.
  - `14-operations/controls/CTL1..CTL5` each say *"It is meant to become preventive by the change protocol"* (mutating one control from detective to preventive), whereas `engineering/14-operations/controls/CTL2-verify-layout/CTL2.md` (line 14) says *"Making it preventive is a different control with the same check"*.
- **Classification:** Design flaw.
- **Product impact:** Agents designing controls cannot tell whether to create 1 control (a detective check run in preventive mode) or 2 controls (a detective control + a separate preventive gate control). This produces inconsistent control inventories and double-counting in coverage/flag reports.
- **Recommended action:** State an explicit granularity and pairing rule in `SKILL.md` and `references/declaring-controls.md`: define the unit of a control (one bounded property / rule / risk) and resolve whether a preventive gate over a detective check is a second control or a station mode of the same control.

#### F1.2 — Protections hidden inside implementation machinery without being recognised as controls

- **Finding:** Several substantive governance protections are hard-coded inside library scripts (`stamp.mjs`, `flags.mjs`, `adapter.mjs`, `ratchet.mjs`) rather than being explicitly surfaced as controls or documented policies.
- **Evidence:**
  - `scripts/stamp.mjs` (line 41): `judgeStamp` emits `unproven-preventing` if a `PREVENTING` control has no prior run with `applied === false` and a non-UNKNOWN verdict. This is an implicit "advisory-before-preventing" soak protection not declared in `SKILL.md` or `references/adapter.md`.
  - `scripts/flags.mjs` (lines 34–38): `validateFlags` applies a stricter error label (`preventive-without-flag`) to `preventive` controls than to `detective` controls (`no-flag`/`unrecognized-flag`) and silently skips `directive` and `corrective` controls entirely.
  - `scripts/adapter.mjs` (lines 21–22): when `boundary.flag.value !== 'on'`, the adapter silently rewrites `mode` to `'detective'` and sets `applied: false`, effectively turning any preventive or ratchet control into an unblocking observer without checking whether the control permits advisory downgrade.
- **Classification:** Design flaw.
- **Product impact:** Hidden protections surprise adopters, cannot be reasoned about from the Skill alone, and violate Controls' own principle that safeguards are explicit, named, and auditable.
- **Recommended action:** Surface every policy rule currently embedded in `stamp.mjs`, `flags.mjs`, and `adapter.mjs` explicitly in `references/`—and decide whether "advisory before preventing" belongs to a formal activation/soak policy (`demand-evidence` / soak strategy) rather than inside `judgeStamp`.

#### F1.3 — `directive` and `corrective` controls are first-class in the taxonomy but neglected in the runtime model

- **Finding:** While `SKILL.md` gives equal conceptual weight to all four DIRT types, the declaration, station, flag, and adapter machinery on `main` models only `detective` and `preventive` controls.
- **Evidence:**
  - `references/enforcing-controls.md` (line 3) and `scripts/lib/find-controls.mjs` (line 29): station modes are `['detective', 'preventive']` only.
  - `scripts/flags.mjs` (line 34) and `scripts/flag-status.mjs` (line 11): explicitly filter `controls.filter((x) => x.type === 'preventive' || x.type === 'detective')`, ignoring `directive` and `corrective` controls (empirically confirmed in Section 4: `validateFlags` returned no error for a `corrective` control with no flag).
  - `scripts/adapter.mjs` (line 4) and `scripts/lib/judge-mode.mjs` (line 4): `MODES = ['detective', 'preventive', 'ratchet']`. No adapter contract exists for `corrective` execution (even though unpromoted `C187` introduces `correcting` mode in `drift.mjs`, it bypasses `runControl` entirely).
- **Classification:** Unrecognised gap (partially addressed for drift only in unpromoted `C187`).
- **Product impact:** Adopters with corrective controls (e.g., auto-remediation, rollback, drift reconciliation) get no flag governance, no STAMP visibility, and no adapter audit trail. Either the product must clearly state which types the runtime machinery governs (and why), or extend flag/adapter support to `corrective` controls.
- **Recommended action:** Explicitly define the runtime scope of the four types: document that `directive` controls have no automated execution boundary (only compliance detection via detective controls), and bring `corrective` controls under explicit flag/authorization/audit governance (especially since corrective actions mutate live state and carry higher blast radius than detective checks).

#### F1.4 — Separation of control purpose from technical implementation is strong in `SKILL.md`, weaker in declarations and scripts

- **Finding:** `SKILL.md` cleanly separates purpose from mechanism (*"Tell the type by what the control does when its rule is broken. Not by its name, its tool, or how firmly it is worded."*). However, `declaring-controls.md` and `find-controls.mjs` couple the control declaration to implementation-shaped artifacts (`baseline-source: <path>.json`, `CTL<n>-<slug>/CTL<n>.md`, `T<n>.test.mjs`, `// Case <id> tests: <control id>`).
- **Evidence:** `references/declaring-controls.md` (lines 23–25); `scripts/lib/find-controls.mjs` (lines 35–43, 60–61, 89–90).
- **Classification:** Design flaw.
- **Product impact:** A control's declaration file mixes enduring purpose (`title`, `description`, `type`) with transient operational configuration (`status`, `strategy`, `baseline-source`, `stations`) and repository layout assumptions. Changing a baseline file path or retiring a ratchet forces edits to the control's core declaration.
- **Recommended action:** Keep control identity/purpose cleanly separated from operational deployment configuration (flags, stations, active strategy parameters, evidence records), or clearly distinguish static declaration fields from runtime/strategy attachments.

---

### Dimension 2: Strategies

#### F2.1 — Four conflicting vocabularies for operational mode across core, flags, and strategies

- **Finding:** The product has accumulated four incompatible mode/state vocabularies that overlap conceptually and directly contradict one another.
- **Evidence:**
  1. **Stations (`references/enforcing-controls.md`, line 3):** `detective`, `preventive`. Explicitly states: *"A ratchet is no mode: it is a temporary strategy of a preventive control."*
  2. **Adapter & Mode Judge (`references/modes.md`, line 36; `references/adapter.md`, line 9; `scripts/lib/judge-mode.mjs`, line 4):** `mode` is `detective`, `preventive`, or `ratchet`—directly contradicting `enforcing-controls.md`—plus `mode: off` when switched off by a flag (`adapter.mjs`, line 32).
  3. **Flags & STAMP (`references/adapter.md`, line 31; `scripts/stamp.mjs`, lines 6–10):** `preventing` (legacy `on`), `advisory` (legacy `off`), `stopped` (plus `UNKNOWN`).
  4. **Drift (`origin/kaal/controls/drift`, `references/drift.md`, lines 23–28):** `pinned`, `audit`, `correcting`.
- **Classification:** Design flaw.
- **Product impact:** An agent reading the full Skill cannot map cleanly between `type` (DIRT), `station mode` (`detective`/`preventive`), `adapter mode` (`detective`/`preventive`/`ratchet`/`off`), `flag value` (`preventing`/`advisory`/`stopped`/`on`/`off`), and `strategy mode` (`pinned`/`audit`/`correcting`). This is the single largest source of cognitive friction in the product.
- **Recommended action:** Establish one canonical model with two cleanly separated orthogonal axes:
  - **Control Type (design):** `directive`, `preventive`, `detective`, `corrective`.
  - **Operational Posture (flag / deployment state):** `stopped`, `advisory` (observe/report only), `enforcing` (block for preventive, act for corrective).
  - **Strategy (judgment rule over findings/state):** `ratchet`, `drift`, `tdd` (and optionally `soak`), which parameterize *how findings are judged*, not a separate set of ad-hoc mode names.

#### F2.2 — Strategies are not composable in the declaration model, forcing TDD (`C222`) to absorb Ratchet

- **Finding:** `find-controls.mjs` allows at most one scalar `strategy:` per control (`ratchet`, `drift`, or `tdd`) with mutually exclusive frontmatter rules. Because strategies cannot be composed, `C222` (`tdd`) had to embed ratchet semantics inside `strategy: tdd` via `allows: [accepted]` + conditional ratchet fields (`baseline-source`, `owner`, `exit`).
- **Evidence:**
  - `origin/kaal/controls/tdd` (`78bb2a6`): `references/tdd.md` states *"An `accepted` source takes the fields of a ratchet."* `find-controls.mjs` requires `baseline-source`, `owner`, `exit` on a `strategy: tdd` control if and only if `allows` includes `accepted`, and refuses them otherwise.
  - `origin/kaal/controls/drift` (`1780523`): `find-controls.mjs` refuses ratchet fields on `strategy: drift` controls, preventing a drift control from being adopted incrementally via a ratchet over legacy drifted resources.
- **Classification:** Design flaw.
- **Product impact:** Every new strategy that interacts with incremental adoption (like drift or TDD) will either duplicate ratchet machinery or be unable to use ratcheting at all. Furthermore, `strategy: ratchet` and `strategy: tdd` with `allows: [accepted]` now represent **two competing ways** to declare the exact same ratchet concept (with `T1898` proving they produce equivalent findings).
- **Recommended action:** Separate **judgment domain** (e.g., state-vs-pin comparison in Drift; test-outcome/weakening judgment in TDD) from **allowance / transition policies** (Ratchet, Planned-RED, Known-Defect, Accepted-Regression, Soak), or allow a control to compose compatible strategies cleanly instead of a single mutually-exclusive `strategy:` scalar.

#### F2.3 — Evaluation of TDD strategy (`C222`) and its four allowance sources

- **Finding:** The common allowed-RED judge (`judgeAllowedRed` + `judgeWeakened` in `C222`) is technically clean, fail-closed, and solves a real engineering problem (eliminating `.red.mjs` parking and centralizing observed-RED judgment). However, **calling it "TDD" mislabels its scope**, and **two of the four allowance sources carry conceptual tension**:
  1. **Strategy name mismatch:** `judgeAllowedRed` and `judgeWeakened` are a **test-allowance and assertion-integrity judge**, not TDD as a whole. Only 1 of its 4 sources (`planned`) is TDD; the other 3 (`accepted`, `known`, `regression`) are general test-suite exception management (legacy debt, known defects, intentional breaking changes). Naming the strategy `tdd` will confuse external agents looking for red-green-refactor workflow guidance or looking for known-defect / regression handling.
  2. **Overlap of `accepted` with Ratchet:** As noted in F2.2, `accepted` duplicates the ratchet strategy inside TDD. Having both `baseline.json` (for non-test checks) and `accepted-red.json` (for test Cases) splits ratchet into two formats (`string[]` vs `{ id, reference }[]`).
  3. **`regression` allowance semantics are broad and risky:** In `tdd.md`, `regression-red.json` allows both a Case going RED *and* holding fewer assertions (`judgeWeakened`), with *"reason, owner, and exit"*. However, `judgeAllowedRed` and `judgeWeakened` only validate `{ id, reference }` + `open`—they do **not** validate that `reason`, `owner`, or `exit` are present or non-empty (unlike `care.mjs`, which validates every required field on `Accept`/`Contain`/`Ratchet`).
  4. **Strong coupling of the four owners to KAAL's capability taxonomy:** `tdd.md` defines the four sources in terms of KAAL's `Change` (`PLAN`/`DO`/`ACT`), `defect capability`, and `Intent`/`Requirement`/`Architecture` elements—concepts an external adopter does not have.
- **Evidence:** `origin/kaal/controls/tdd` (`78bb2a6`): `references/tdd.md`, `scripts/tdd.mjs`, `01-intent/I54-.../I54.md`, `02-requirements/F249-.../F249.md`.
- **Classification:** Design flaw (naming, `accepted`/ratchet duplication, unvalidated regression metadata) + Delivery gap (Engineering `B2` convergence of `engineering/placement/lane` onto `judgeAllowedRed` is not yet done).
- **Product impact:** The common allowance model fits well conceptually as an **exception/allowance layer** over detective/preventive test checks, and its separation of ownership (`Change` owns `planned-red.json` in `C272`; Controls only judges) is a strong architectural pattern. However, misnaming it `tdd` and duplicating ratchet creates long-term conceptual drift.
- **Recommended action:**
  - Consider renaming the strategy or clarifying its scope (e.g., `test-allowance` or `allowed-red`, with TDD's `planned` as one source) so agents recognize it for known defects, ratcheted tests, and regressions too.
  - Unify ratchet baseline handling so `accepted` is a genuine composition with Ratchet rather than a parallel format.
  - Validate required metadata (`owner`, `reason`, `exit`) or explicitly state where each source owner validates it.

#### F2.4 — Soak is used in practice across KAAL but is absent as a Controls strategy

- **Finding:** "Soak" (running a control in advisory/shadow or parallel preventive mode across $N$ distinct revisions before promoting it to enforcement or retiring a legacy gate) is actively practiced in `engineering/release-management/` (5 preventive runs on distinct revisions) and partially hardcoded in `scripts/stamp.mjs` (`unproven-preventing` requiring $\ge 1$ prior advisory run), yet **soak does not exist as a documented strategy or script** in `packages/kaal-controls`.
- **Evidence:**
  - `grep` across `packages/kaal-controls/skills/` returns 0 matches for `soak`.
  - `packages/kaal-controls/00-changes/C183-flip-check-4/act.md` mentions *"the soak of the advisory entries"*.
  - `engineering/release-management/` (`C153`, `C168`, `C170`, `C201`, `C205`, `C216`) implements ad-hoc 5-run soak criteria outside `kaal-controls`.
  - `scripts/stamp.mjs` (line 41) enforces a 1-run advisory prerequisite without calling it soak.
- **Classification:** Unrecognised gap.
- **Product impact:** Adopters have no product-level guidance or pure judge for safely graduating a control from observation (`advisory`) to enforcement (`preventing`) over a required soak window (number of runs, distinct revisions, zero false positives/unknowns).
- **Recommended action:** Decide whether soak should be a first-class strategy (or transition readiness judge integrated with `demand-evidence.mjs` and `stamp.mjs`) rather than scattered across `release-management` ad-hoc rules and an undocumented line in `stamp.mjs`.

#### F2.5 — Drift (`C187`) is conceptually strong but disconnected from `runControl` and `flags.json`

- **Finding:** `drift.mjs` (`C187`) is well-engineered—its distinction between `drift` (live $\neq$ pinned) and `outdated` (live $=$ pinned $\neq$ main), its refusal to auto-correct when `main` has moved on, its refusal to delete undeclared live items, and its `judgeCorrected` post-action verification are genuinely strong design choices. However, `drift.mjs` invents its own 3 modes (`pinned`, `audit`, `correcting`) and does not integrate with `adapter.mjs` (`runControl`) or `flags.mjs`.
- **Evidence:** `origin/kaal/controls/drift` (`1780523`): `references/drift.md`, `scripts/drift.mjs`; compare with `scripts/adapter.mjs` (line 4) and `scripts/flags.mjs` (line 34).
- **Classification:** Design flaw.
- **Product impact:** Drift controls cannot run through the standard Controls adapter (`runControl`) without a bespoke wrapper, breaking `CTL1` (`verify Adapter`), which demands every control run through one thin adapter.
- **Recommended action:** Align Drift's modes with the unified operational posture model (`advisory` / `enforcing` / `stopped` applied to `detective`, `preventive`, or `corrective` controls) and define how `runControl` wraps `drift.mjs` (including corrective execution records).

---

### Dimension 3: Product coherence

#### F3.1 — Direct contradiction on the Control `status` / facts model (3 competing models)

- **Finding:** The package contains three incompatible definitions of a control's lifecycle facts:
  1. **4-level cumulative ladder (`declaring-controls.md`, line 15; `judging-status.md`, line 37; `find-controls.mjs`, lines 31, 102):** `designed` (1) $\subset$ `implemented` (2) $\subset$ `running` (3) $\subset$ `tested` (4), where *"each value includes the ones before it: a tested control is also running, implemented and designed."*
  2. **4 independent boolean facts (`adapter.md`, line 19; `adapter.mjs`, line 5):** *"Defined, implemented, running and tested are four independent facts, not stages of maturity. Each has its own proof for the specific control and revision, and none implies another."* (Also renames `designed` $\to$ `defined`.)
  3. **6 facts (`demand-evidence.mjs`, lines 5–8):** `defined`, `implemented`, `installed`, `running`, `testedPre`, `testedOperational`.
- **Evidence:** Exact lines cited above; `scripts/lib/judge-self.mjs` (lines 6, 21) even has to translate the ladder (`rank >= 1/2/3`) into the 4 booleans to bridge the contradiction.
- **Classification:** Design flaw.
- **Product impact:** Agents receive directly contradictory instructions within the same Skill's `references/` folder. For example, a control whose tests pass in CI (`testedPre: true`) before it is deployed to production (`running: false`) is **impossible to represent honestly** on the cumulative ladder (`tested` falsely claims `running`), which is why `adapter.md` and `demand-evidence.mjs` broke away from it—without ever updating `declaring-controls.md`, `judging-status.md`, or `find-controls.mjs`.
- **Recommended action:** Retire the cumulative `status` ladder in favor of the independent facts model (`defined`, `implemented`, `running`, `tested` — or explicitly distinguishing `testedPre` vs `testedOperational`) across `declaring-controls.md`, `judging-status.md`, `find-controls.mjs`, `adapter.md`, and `demand-evidence.mjs`.

#### F3.2 — `SKILL.md` fails to index 3 of 9 reference documents, and `README.md` is severely stale

- **Finding:** The package's entry points do not accurately describe what the package contains.
- **Evidence:**
  - `skills/kaal-controls/SKILL.md` (line 45) links to 6 references (`declaring-controls.md`, `judging-status.md`, `enforcing-controls.md`, `modes.md`, `care.md`, `adapter.md`), omitting `references/adoption.md` on `main`, and neither `C187` (`drift.md`) nor `C222` (`tdd.md`) adds a link in `SKILL.md`.
  - `packages/kaal-controls/README.md` (lines 3–10) still says: *"This first slice is a candidate Agent Skill and the scenarios that show an agent using it. It is not published, not deployed where agents discover skills, and not part of the workspaces... Testing owns verification, validation and findings, and the Skill cites it."* In reality, `packages/kaal-controls` **is** in root `package.json` `workspaces` (line 16), contains 30 scripts/modules, 5 CTLs, 37 Changes, and `controls/N8` explicitly prohibits citing `kaal-testing`.
- **Classification:** Delivery gap (documentation drift).
- **Product impact:** First-time agents starting at `README.md` or `SKILL.md` get a misleading picture of the product and miss entire capabilities (`adoption.md` census, `drift.md`, `tdd.md`).
- **Recommended action:** Update `README.md` to reflect the current product surface and maintain a complete, tested index of all `references/*.md` files in `SKILL.md` (a simple Case can verify every reference file is linked from `SKILL.md`).

#### F3.3 — Documentation recommends a deprecated script excluded from npm publication, and 6 shipped scripts are undocumented

- **Finding:** The published package surface and its Skill references are out of sync in both directions.
- **Evidence:**
  - `references/adapter.md` (line 31) instructs users to run `node scripts/flag-status-command.mjs --flags flags.json --controls controls.json --runs runs.json`. Yet `packages/kaal-controls/package.json` (line 15) explicitly **excludes** `!skills/kaal-controls/scripts/flag-status-command.mjs` from `"files"`, and `T1710` requires excluded files to be marked `DEPRECATED shim`. An external consumer installing `@kaihacksai/kaal-controls` will not have this file.
  - Conversely, 6 scripts shipped in `skills/kaal-controls/scripts/` — `verify-adapter.mjs`, `verify-delivery.mjs`, `verify-record.mjs`, `demand-record.mjs`, `demand-evidence.mjs`, `recognize-adapter.mjs` — plus `scripts/lib/judge-self.mjs` are **never mentioned** in `SKILL.md` or any `references/*.md` file (only `runAdapterRatchet` in `adapter-ratchet.mjs` gets one sentence in `adapter.md`).
  - `references/adapter.md` (line 31) refers to `STAMP` (`OK`, `Torn`, `Mute`) without ever defining what the acronym stands for (`Stopped`, `Torn`, `Advisory`, `Mute`, `Preventing`) or explaining its state table.
- **Classification:** Design flaw + Delivery gap.
- **Product impact:** External adopters cannot execute a documented CLI command, cannot discover 6 of the package's core verification/demand scripts, and cannot understand STAMP without reading `stamp.mjs` source code.
- **Recommended action:** Remove references to excluded shims from `references/` (point to pure library exports or clearly separate hosting CLI wrappers); document every published script export (or move KAAL-only meta-control checks out of the published Skill); and document STAMP completely if it is part of the public product.

#### F3.4 — Controls' own `CTL1–CTL5` and `judgeSelf` do not yet demonstrate the principles the product teaches

- **Finding:** While `controls/I34` (*"the package practises what it ships"*) is an admirable intent, Controls' own self-application currently falls short of its own standards in three ways:
  1. All five package controls (`packages/kaal-controls/14-operations/controls/CTL1..CTL5`) declare `status: implemented` and have **no `stations:`** line; none of them runs on a boundary in `engineering/14-operations/controls/flags.json`.
  2. `scripts/lib/judge-self.mjs` (line 22) hardcodes `running: false` (*"no station registers a control of the package and no run of the adapter is observed"*), and line 23 computes **`tested: c.tests.length > 0`** — treating the mere existence of a test file citing `CTL<n>` as proof of `tested: true`! This directly violates `SKILL.md` (*"A claim is no stronger than what has been observed"*) and `references/judging-status.md` (*"A `tested` claim is shown when the control's own `evidence` minimum is met by recorded runs of its Cases"*).
  3. Meanwhile, KAAL's own `engineering/14-operations/controls/flags.json` mixes legacy `"value": "on"` (24 entries for `release/CTL37–CTL42`) with new `"value": "advisory"` (4 entries for `release/CTL23`), omits `controls/CTL1–CTL5` entirely, and `engineering/controls/README.md` still carries an unpromoted/superseded `engineering/C3` PLAN describing a completely different control layout (`intent.md`, `requirements.md`, `architecture.md`, `testing.md`) than what `packages/kaal-controls` ships (`CTL<n>.md` frontmatter).
- **Evidence:** `packages/kaal-controls/14-operations/controls/CTL1..CTL5`; `scripts/lib/judge-self.mjs` (lines 21–24); `engineering/14-operations/controls/flags.json` (lines 1–174); `engineering/controls/README.md` (lines 25–32). Note: `engineering/release-management/05-src/adapter/run-verify-adapter.mjs` *does* run `controls/CTL1` structurally in detective mode, which is a genuine positive example of adoption—yet `CTL1.md` and `judgeSelf` do not reflect it.
- **Classification:** Delivery gap (`CTL1–CTL5` not yet wired/running; `C3` README stale) + Design flaw (`judgeSelf` equating test-file presence with `tested: true`).
- **Product impact:** Credibility risk: a product teaching epistemic rigor undermines its own lesson if its own self-judge (`judgeSelf`) conflates test-file presence with observed test execution.
- **Recommended action:** Fix `judgeSelf` to derive `tested` from recorded evidence runs (or leave it `null`/unknown when no run records are supplied), align `flags.json` to canonical values (`preventing`/`advisory`/`stopped`), and retire or update the stale `engineering/controls/README.md` layout description.

#### F3.5 — Two disconnected evidence/record schemas and disconnected `care` vs `ratchet` workflows

- **Finding:** `judging-status.md` (`scripts/lib/evidence.mjs`) and `adapter.md` (`scripts/adapter.mjs`) define different record formats (`{ case, x, run, outcome, by, handled }` vs `{ control, x, run, sha, verdict, by: 'adapter', mode, applied, flag }`), and `care.mjs` (`judgeDecision`) produces `ratchet` / `accept` / `contain` decisions that have no schema bridge to `ratchet.mjs` baselines or `tdd.mjs` allowance files.
- **Evidence:** `references/judging-status.md` (lines 31–33) vs `references/adapter.md` (lines 13, 25); `scripts/care.mjs` (line 4) vs `scripts/ratchet.mjs` (lines 6–17).
- **Classification:** Unrecognised gap.
- **Product impact:** Adopters have to glue together separate JSON shapes across evidence, adapter runs, care decisions, and ratchet baselines, with no end-to-end record contract explaining how a `care` decision (`Ratchet`) initiates a `ratchet` adoption step (`judgeAdoption`).
- **Recommended action:** Document a small, coherent data-flow map showing how records connect (Check $\to$ Adapter run record $\to$ Care disposition/response $\to$ Ratchet/TDD allowance $\to$ Evidence judgment) and align field names (`revision`/`sha`, `verdict`/`outcome`, `control`/`case`).

---

### Dimension 4: Independent agent usability experiment (Summary findings)

*(Full experiment walkthrough and structured record are in **Section 4** below.)*

#### F4.1 — Core taxonomy teaches well, but operational adoption fails without undocumented KAAL knowledge

- **Finding:** An independent agent using only `packages/kaal-controls/skills/kaal-controls/` can accurately classify controls into DIRT types and calibrate claims, and can run `runControl` / `judgeRun` cleanly in isolation. However, it **cannot** declare its own repository's controls using `findControls` (hardcoded KAAL stations), cannot discover `adoption.md` / `drift.md` / `tdd.md` from `SKILL.md`, cannot reconcile the 3 status models or 4 mode vocabularies, and hits silent policy rules (`unproven-preventing` in `stamp.mjs`, `corrective` ignored in `validateFlags`).
- **Evidence:** Section 4 experiment + live read-only Node execution against `find-controls.mjs`, `adapter.mjs`, `stamp.mjs`, and `flags.mjs`.
- **Classification:** Design flaw.
- **Product impact:** Today, KAAL Controls succeeds as a **conceptual essay (`SKILL.md`)** and as **individual pure-function utilities**, but fails as an **end-to-end self-teaching product** for an independent agent.
- **Recommended action:** Test the Skill end-to-end against a non-KAAL adopter scenario (like Acme Billing API) as part of Controls' own acceptance criteria.

---

### Dimension 5: Product independence

#### F5.1 — Hardcoded KAAL stations, identifiers, and concepts inside published Skill and library scripts

- **Finding:** Despite `controls/N8` (*"The Skill and its scripts know nothing of the KAAL repository"*) and `engineering/F109` (`T1825`), the published `skills/kaal-controls/` tree embeds KAAL-specific concepts and hardcodes KAAL's internal lifecycle:
  1. **Hardcoded KAAL stations:** `scripts/lib/find-controls.mjs` (line 28) hardcodes `const STATIONS = ['Developing', 'Collecting', 'Integrating', 'Hotfixing', 'Wiring', 'Promoting', 'Publishing']` and **rejects** any other station name (verified in Section 4: `PR:preventive` fails validation). `references/enforcing-controls.md` (line 3) teaches these exact 7 KAAL stations as universal.
  2. **Hardcoded KAAL governance artifacts in declarations:** `references/declaring-controls.md` (lines 6, 11, 16, 21, 25–26) mandates `id: <capability>/CTL<n>`, `has: [<capability>/I3]` (requiring KAAL's `Intent`, `Requirements`, `Architecture` chain), `CTL<n>-<slug>/CTL<n>.md`, `T<n>.test.mjs`, `// Case <id> tests: <control id>`, and *"A change identifier is not a control id"*.
  3. **Hardcoded KAAL ownership/lifecycle in published scripts:**
     - `scripts/demand-record.mjs` (lines 3, 21, 26): hardcodes `pr.capability` and comments on `post-WIRE` facts.
     - `scripts/lib/judge-self.mjs` (lines 7, 23): hardcodes `OWN = '14-operations/controls/CTL'` and `skills/kaal-controls/scripts/${name}.mjs` — a KAAL-package self-test living inside the **published** `skills/kaal-controls/scripts/lib/` folder!
     - `scripts/ratchet.mjs` (line 35) and `scripts/judge-ratchet.mjs` (line 3): refer to *"the Change it carries"* and *"the Changes the step carries"*.
  4. **KAAL-specific Intents inside `packages/kaal-controls/01-intent/`:** `I39-kaal-states-where-its-controls-run`, `I40`, `I41` and Changes `C181–C183` are KAAL repository adoption work living inside the distributable product's own `01-intent/` and `00-changes/`.
- **Evidence:** Exact files and lines above; `packages/kaal-engineering/02-requirements/F109-controls-package-names-no-kaal/T1825.test.mjs` (lines 10–13) only scans a narrow regex list (`engineering/14-operations`, `release/CTL\d+`, `KAAL_RELEASE_...`), so `T1825` passes GREEN even while all four couplings above remain in the published package.
- **Classification:** Design flaw (station/concept coupling) + Unrecognised gap (`judge-self.mjs` in published `scripts/lib/`; narrow `T1825` guard).
- **Product impact:** An external team with no knowledge of KAAL cannot adopt `findControls`, `registryAt`, or `demandRecord` without adopting KAAL's exact 7 station names, capability/Intent taxonomy, and folder layout.
- **Recommended action:**
  - Make stations caller-supplied (or open strings validated against an adopter's declared station list) rather than hardcoding KAAL's 7 stations.
  - Make `has:` optional or generic (e.g., `serves:` / `purpose:` / external link) so non-KAAL adopters do not have to fabricate `<capability>/I<n>` IDs.
  - Generalize `pr.capability` in `demand-record.mjs` to `change.owner` (or `scope`).
  - Move `scripts/lib/judge-self.mjs` out of `skills/kaal-controls/` (into `test/`), since no external consumer ever runs Controls' self-check.

#### F5.2 — Package dependency independence (`kaal-testing`) is recognized and in progress (`C220`)

- **Finding:** On `main`, `packages/kaal-controls/package.json` (line 27) declares `"devDependencies": { "kaal-testing": "0.0.1" }` and `test/lane.mjs` / `test/lib/judge-lane.mjs` import `kaal-testing/run` and `kaal-testing/expectations`. Running `npm test -w @kaihacksai/kaal-controls` in a clean checkout fails immediately with `ERR_MODULE_NOT_FOUND: Cannot find package 'kaal-testing'`.
- **Evidence:** `packages/kaal-controls/package.json` (line 27), `test/lane.mjs` (line 7), `origin/kaal/controls/no-kaal-dependency` (`774412e`, `C220` PLAN).
- **Classification:** Delivery gap (recognized in `C220` PLAN, gated on `engineering/C57` landing on `main`).
- **Product impact:** Once `C57` and `C220` land, `packages/kaal-controls` will have zero KAAL package dependencies, cleanly supporting standalone installation and testing.
- **Recommended action:** Proceed with `C57` $\to$ `C220` DO; additionally verify in `C220` that `npm pack` produces a tarball whose documented exports and examples all work in a standalone directory outside the monorepo.

#### F5.3 — Incremental adoption path is strong at the library level, unclear at the Skill level

- **Finding:** Because every core script (`adapter.mjs`, `ratchet.mjs`, `care.mjs`, `census.mjs`, `flags.mjs`, `stamp.mjs`, `drift.mjs`, `tdd.mjs`) is a zero-dependency pure ES module, external adopters *can* adopt individual functions incrementally (e.g., just `judgeRun` for a ratchet, or just `judgeDecision` for finding triage). However, the documentation never explains an incremental adoption ladder (e.g., Level 0: taxonomy & claim calibration $\to$ Level 1: pure check + adapter $\to$ Level 2: flags & STAMP $\to$ Level 3: strategies & declarations).
- **Evidence:** `SKILL.md` dumps 6 reference links on line 45 with no adoption sequence; `package.json` has no `"exports"` map defining the supported public JS API surface.
- **Classification:** Unrecognised gap.
- **Product impact:** External adopters see 30 script files in `skills/kaal-controls/scripts/` with no `"exports"` entry points and no guidance on where to start small.
- **Recommended action:** Add an explicit `"exports"` map to `package.json` for the stable public pure functions and add a 10-line "Start small / incremental adoption" guide to `SKILL.md` or `README.md`.

---

## 4. Results of the independent agent usability experiment

### Scenario (independent of KAAL)

**Target system:** **Acme Billing API** — a small Node.js/TypeScript service (3 engineers, GitHub, GitHub Actions, Terraform for AWS Staging/Prod) with four known existing violations:
1. 14 legacy HTTP endpoints lack OpenAPI schema validation.
2. 3 existing npm dependencies have moderate-severity CVEs.
3. Staging AWS IAM/config occasionally drifts from Terraform after manual Console hotfixes.
4. Developers occasionally merge PRs without a second reviewer or with skipped/deleted tests.

**Constraint:** Approach strictly through `packages/kaal-controls/skills/kaal-controls/SKILL.md` and its `references/*.md` (noting where unpromoted `C187`/`C222` would change the experience), without modifying any KAAL files.

### Walkthrough across the 6 steps

1. **Design & classify controls (Steps 1–2):**
   - **Directive:** `billing/CTL0` — Engineering policy requiring OpenAPI schemas, CVE triage, second-reviewer approval, and Terraform-only infrastructure changes.
   - **Detective:** `billing/CTL1` (OpenAPI schema scanner), `billing/CTL2` (CVE dependency scanner), `billing/CTL3` (Terraform drift audit), `billing/CTL4` (test-suite / skipped-test check).
   - **Preventive:** `billing/CTL5` (PR merge gate requiring `CTL1` ratchet + `CTL2` + `CTL4` + 2nd reviewer), `billing/CTL6` (Staging/Prod deploy gate blocking on drift).
   - **Corrective:** `billing/CTL7` (Scheduled Terraform reconciliation restoring pinned Staging config).
   - *Friction encountered:* `SKILL.md` did not tell us whether `CTL5` (the PR gate) should be a separate preventive control or a `preventive` station mode on `CTL1`/`CTL2`/`CTL4`. When we wrote a declaration for `billing/CTL1` with `stations: [PR:preventive]` and ran `findControls`, it **failed** with:
     ```json
     {
       "field": "stations",
       "reason": "stations is not a list of <Station>:<mode>, each station once",
       "recovery": "Write stations as [<Station>:<mode>, ...] with each station once. Stations: Developing, Collecting, Integrating, Hotfixing, Wiring, Promoting, Publishing..."
     }
     ```
     We also had to fabricate `has: [billing/I1]` even though Acme has no KAAL Intents.

2. **Combine controls into a strategy & introduce with known violations (Steps 3–4):**
   - For the 14 legacy endpoints lacking OpenAPI schemas, `references/modes.md` clearly guided a **ratchet** (`baseline.json` listing the 14 endpoint names + `history.jsonl`). Testing `runControl` with 1 endpoint fixed and the baseline not updated correctly returned:
     `{"verdict":"FAIL","blocked":true,"reasons":["stale-allowance"],"stale":["POST /v1/charges"]}`.
   - For the 3 moderate CVEs, `references/care.md` cleanly separated **Disposition** (`valid` / `invalid` / `unknown`) from **Response** (`Contain` / `Accept` / `Ratchet` / `Eliminate`) and required separating `proposedBy` from `selectedBy`. However, `care.md` gave no guidance on expiry/re-review dates for `Accept`/`Contain`, and no mechanical link from a `Ratchet` decision to `ratchet.mjs`.
   - *Missed step due to broken index:* Starting from `SKILL.md`, we would have missed `references/adoption.md` (census before adoption) completely unless we followed the footer link in `modes.md`.
   - For Terraform drift: on `main`, there is **no drift guidance**. On unpromoted `C187`, `drift.md` (also unlinked from `SKILL.md`) guided `pinned`/`audit`/`correcting`, but used different mode names than `adapter.mjs` and forbade combining with `strategy: ratchet`.
   - For skipped/deleted tests: on `main`, no TDD/test-weakening guidance exists. On unpromoted `C222`, `tdd.md` (also unlinked from `SKILL.md`) guided `judgeWeakened` (`removed` always `FAIL`), which directly catches deleted tests—but requires KAAL's `Change`/`defect`/`Intent` record ownership model.

3. **Evolve from observation to enforcement (Step 5):**
   - We hit **four overlapping mechanisms** (`stations: detective → preventive`, `flags.json: advisory → preventing`, `strategy: ratchet → empty baseline → preventive`, and undocumented `demand-evidence.mjs`).
   - Testing `judgeStamp` on a `PREVENTING` control that passed on its first run returned `"reasons": ["unproven-preventing"]` — an undocumented rule requiring a prior `applied: false` run.
   - Testing `validateFlags` with `billing/CTL1` (`preventive`) and `billing/CTL7` (`corrective`), both missing flags, returned `{"ok":false,"errors":["preventive-without-flag:billing/CTL1@PR"]}` — silently ignoring the `corrective` control!
   - Attempting to follow `references/adapter.md`'s CLI instruction (`node scripts/flag-status-command.mjs`) relies on a script excluded from npm publication.

4. **Evidence, exceptions, and corrective actions (Step 6):**
   - Evidence: `judging-status.md` (`evidence: [fixture:3, merge:2, provoked:1:fail]` + `{ case, x, run, outcome, by, handled }`) and `adapter.md` (`provenRuns` with `x: 'real'`, `by: 'adapter'`, `established`) did not explain how they relate.
   - Exceptions: three disconnected mechanisms (`care.md` `Accept`/`Contain`, `modes.md` baseline, `tdd.md` `*-red.json`).
   - Corrective actions: `SKILL.md` defines `corrective`, but on `main` no runtime script (`adapter.mjs`, `flags.mjs`, `stamp.mjs`) models or governs corrective actions.

### Structured experiment record

| Observation category | Concrete findings from Acme Billing API experiment |
| --- | --- |
| **Where the product successfully guides** | (1) Telling DIRT types apart by failure behavior (`SKILL.md`). (2) Calibrating claims strictly to observed evidence (`SKILL.md`). (3) Ratchet invariants — no growth, stale allowance fails, unknown blocks, removable filter (`modes.md`, `ratchet.mjs`). (4) Two-step finding triage separating disposition from authorized response (`care.md`, `care.mjs`). (5) Census discipline before adoption (`adoption.md`, `census.mjs`). |
| **Where guidance is ambiguous or contradictory** | (1) Cumulative 4-rank `status` ladder (`declaring-controls.md`, `judging-status.md`) vs 4 independent facts (`adapter.md`) vs 6 facts (`demand-evidence.mjs`). (2) *"A ratchet is no mode"* (`enforcing-controls.md`) vs `mode: 'ratchet'` (`modes.md`, `adapter.md`). (3) Four mode vocabularies (`detective`/`preventive`, `detective`/`preventive`/`ratchet`/`off`, `preventing`/`advisory`/`stopped`/`on`/`off`, `pinned`/`audit`/`correcting`). (4) 1 control changing mode vs 2 paired controls (detective + preventive gate). |
| **Where assumptions had to be made** | (1) How to map Acme's pipeline stages (`PR`, `Staging`, `Prod`) onto KAAL's hardcoded 7 stations. (2) What `has: [<capability>/I1]` should point to when no Intent system exists. (3) How many advisory soak runs satisfy *"tested"* / *"ready to enforce"*. (4) How `care.mjs` decisions connect to `ratchet.mjs` baselines. (5) What `STAMP` means (`Stopped/Torn/Advisory/Mute/Preventing`). |
| **Where additional information is needed** | (1) Control granularity criteria (when to split vs bundle). (2) Incremental adoption sequence & public JS API `"exports"`. (3) Corrective control execution, authorization, and flag governance. (4) Expiry/review cadence for `Accept`/`Contain` exceptions in `care.md`. (5) Links from `SKILL.md` to `adoption.md`, `drift.md`, `tdd.md` and docs for `verify-*`/`demand-*` scripts. |
| **Where an agent would likely make an incorrect decision** | (1) Skipping the census (`adoption.md`) because `SKILL.md` never mentions it. (2) Running a `PREVENTING` control directly without an advisory run and hitting unexpected `unproven-preventing` in `stamp.mjs`. (3) Assuming `validateFlags` protects `corrective` controls (it silently skips them). (4) Relying on `scripts/flag-status-command.mjs` in an external install where it is not published. (5) Conflating `strategy: tdd` (`allows: [accepted]`) with `strategy: ratchet`. |
| **Where own knowledge was relied upon** | (1) Designing the control set and deciding granularity for Acme's 4 risks. (2) Choosing a soak duration before flipping advisory $\to$ preventing. (3) Designing GitHub Actions wiring, IAM least-privilege separation, and Terraform rollback mechanics (legitimately the adopter's job, though boundaries could be clearer). (4) Translating KAAL's `Collecting`/`Integrating`/`Promoting` stations into standard CI/CD stages. |

---

## 5. Prioritised product recommendations

All recommendations are proposals for CPO review and Owner decision.

### P0 — Fix conceptual contradictions and external blockers before publishing

1. **Unify the operational vocabulary (F2.1, F2.5).** Standardize on two orthogonal concepts across all docs and scripts: **Control Type** (`directive`, `preventive`, `detective`, `corrective`) and **Operational Posture** (`stopped`, `advisory`, `enforcing`), with **Strategies** (`ratchet`, `drift`, `tdd`/allowance) as judgment layers rather than competing mode enums.
2. **Resolve the `status` ladder vs independent facts contradiction (F3.1).** Retire the cumulative maturity ladder in `declaring-controls.md`, `judging-status.md`, and `find-controls.mjs` in favor of the independent facts model (`defined`, `implemented`, `running`, `tested` — clarifying pre-deployment vs operational testing).
3. **Remove hardcoded KAAL coupling from the published Skill & library (F5.1).**
   - Make `stations` caller-configurable instead of hardcoding KAAL's 7 stations in `find-controls.mjs` and `enforcing-controls.md`.
   - Make `has:` optional or generic (not requiring KAAL `<capability>/I<n>` Intents).
   - Generalize `pr.capability` in `demand-record.mjs`.
   - Move `scripts/lib/judge-self.mjs` out of the published `skills/` tree into `test/`, and fix its `tested: c.tests.length > 0` shortcut (F3.4).
4. **Fix Skill entry points and publication alignment (F3.2, F3.3).** Link every `references/*.md` (including `adoption.md`, `drift.md`, `tdd.md`) from `SKILL.md`; update `README.md`; remove references to excluded shim `flag-status-command.mjs` from `adapter.md`; define `"exports"` in `package.json`.

### P1 — Strengthen strategy architecture and runtime completeness

5. **Make strategies composable and clarify TDD's name/scope (F2.2, F2.3).** Allow a control to combine a judgment strategy (e.g. Drift or Test-Suite) with an allowance/transition strategy (Ratchet, Planned-RED, Known-Defect, Accepted-Regression) rather than forcing a single scalar `strategy:` that makes TDD swallow Ratchet. Consider renaming `strategy: tdd` to reflect all four allowance sources.
6. **Add explicit control granularity & pairing guidance (F1.1).** State when a concern deserves its own control and resolve the 1-control-with-mode vs 2-controls (detective + preventive gate) ambiguity.
7. **Bring `corrective` controls into flag/adapter governance and surface hidden protections (F1.2, F1.3).** Ensure `validateFlags` and `adapter.mjs` govern `corrective` controls (or explicitly document why not), document STAMP completely, and decide whether `unproven-preventing` belongs in a formal **Soak** strategy (F2.4).

### P2 — Complete in-flight delivery and end-to-end coherence

8. **Complete `C57` $\to$ `C220` $\to$ `B2` and wire Controls' own `CTL1–CTL5` (F3.4, F5.2).** Land package independence (`C220`), converge Engineering's lane onto `judgeAllowedRed` (`B2`), add a standalone `npm pack` consumer test outside the monorepo, and bring `controls/CTL1–CTL5` to `running` with real observed evidence.
9. **Bridge `care` $\to$ `ratchet`/`tdd` and document an incremental adoption ladder (F3.5, F5.3).** Connect finding disposition/response records to allowance baselines and provide a 4-step "start small" guide for external adopters.

---

## 6. Learnings applicable to other KAAL capabilities

1. **Pure-function judgment separated from platform I/O is a winning pattern (`Learning`).** Controls' discipline of keeping scripts pure (`{ path, text }` in, structured verdict out, `UNKNOWN` fails closed) makes capabilities portable, deterministic, and easy to test. Other KAAL capabilities should preserve this pattern—and pair it with an explicit `package.json` `"exports"` map.
2. **Regex-based "KAAL-free" guards give false confidence (`Learning`).** `engineering/F109` (`T1825`) checked for literal KAAL paths/flags (`engineering/14-operations`, `KAAL_RELEASE_*`) and passed GREEN while deep conceptual coupling (hardcoded KAAL station names, `pr.capability`, mandatory `<capability>/I<n>` Intents, `14-operations/controls/CTL`) remained in the published package. **Independence must be verified by an external-consumer test (installing the packed tarball in a non-KAAL fixture repo), not only by string grepping.**
3. **Rapid incremental Changes need periodic conceptual consolidation (`Learning`).** Across 37 Changes, Controls evolved from a maturity ladder to independent facts, from `on`/`off` to `preventing`/`advisory`/`stopped`, and from `ratchet` as a mode to `ratchet` as a strategy—leaving earlier docs and scripts behind. Capabilities evolving quickly need explicit "consolidation" or "deprecation-cleanup" checkpoints so old models do not coexist silently with new ones.
4. **Delivery-through-KAAL experiment learning: KAAL has no clean governance path for standalone CPO-commissioned assessments (`Learning`).**
   - **Classification & home ambiguity:** `kaal-review` (`SKILL.md`, `references/review-items.md`) is the closest conceptual Skill, and `engineering/F61` designates `<capability>/02-learnings/reviews/RV<n>.md` for persisted targeted reviews—but `F61` makes persistence conditional on a worthiness decision owned by Review, and `RV<n>.md` assumes a pre-authored `V<n>.md` Review Item. Meanwhile, `engineering/F59` narrows `02-learnings/research/` to external references, and `kaal-research` narrows rehearsals to agent trials. Only `engineering/research/` (`owned-trees.md`, `representation.md`) provides precedent on `main` for Owner/CPO-commissioned strategic assessments in plain Markdown without modifying the assessed capability's package.
   - **Branching & lifecycle friction:** `engineering/github/branching.md` and `Promotion Source` (`engineering/github/lineage.ts`) prohibit direct PRs to `main` from working branches (`bypass_actors: []`), requiring a two-hop collector flow (`working branch → kaal/<capability>/<concern> → main`). Yet `engineering/release-management/strategy.md` assumes every collector carries a full PDCA cycle (`PLAN`, `DO`, `ACT`), which does not fit a read-only product assessment that explicitly must not implement changes or create remediation Changes.
   - **Takeaway for KAAL:** Define a lightweight, first-class path (home + schema + PR/collector rule) for independent assessments and strategic reviews that produce decisions for the CPO/Owner without modifying the assessed capability.

---

## 7. Open questions requiring CPO or Owner decisions

1. **Control granularity & pairing:** Should a preventive gate enforcing a detective check be declared as **two separate controls** (detective + preventive gate, as in `release/CTL2`+`CTL5` and `engineering/CTL2`) or **one control** deployed in `advisory` vs `enforcing` posture?
2. **Canonical status model:** Should Controls formally retire the cumulative 4-rank `status` ladder (`designed` $\to$ `tested`) in favor of independent facts (`defined`, `implemented`, `running`, `testedPre`, `testedOperational`) across all declarations and scripts?
3. **TDD strategy naming & scope (`C222`):** Should `strategy: tdd` be kept as `tdd`, or renamed (e.g., `allowed-red` / `test-allowance`) given that 3 of its 4 sources (`accepted`, `known`, `regression`) are general test-exception management rather than TDD? And should `accepted` be unified with Ratchet rather than duplicating ratchet fields inside TDD?
4. **Soak as a first-class strategy:** Should "soak" (advisory-before-enforcing / multi-revision stability window) be promoted to an explicit Controls strategy/judge, or remain an adopter-side operational policy outside `kaal-controls`?
5. **Scope of runtime machinery for `corrective` controls:** Should `adapter.mjs`, `flags.mjs`, and `stamp.mjs` be extended to govern `corrective` controls (e.g., drift auto-remediation), or should Controls explicitly scope its flag/adapter layer to `detective` and `preventive` controls?
6. **External station & identity decoupling:** Should `find-controls.mjs` accept arbitrary adopter-defined stations and make `has:` (Intent links) optional for non-KAAL consumers?
7. **Canonical home for CPO-commissioned assessments:** Should this assessment (and future independent product assessments) live in `engineering/research/`, or be formalised under `02-learnings/reviews/` with a dedicated assessment/review schema?

---

## 8. Assessment limitations

- **Test execution in clean checkout:** `npm test -w @kaihacksai/kaal-controls` could not execute end-to-end because `node_modules` is not pre-installed in this checkout and `test/lane.mjs` imports `kaal-testing` (an observed symptom of `C220`, not a test failure of Controls' logic). Individual pure scripts (`find-controls.mjs`, `adapter.mjs`, `stamp.mjs`, `flags.mjs`) were executed directly via Node 22 in read-only mode during the usability experiment.
- **Unpromoted branches are in flight:** `C220` (`774412e`, PLAN only), `C222` (`78bb2a6`, DO without ACT), `C187` (`1780523`, ACT), `C272` (`c8ffe23`, ACT), and `C57` (`2a14a54`, ACT) were inspected via `git show` against their current remote tips; subsequent commits before promotion may alter details.
- **Live GitHub enforcement & ruleset internals:** Repository ruleset names and active status were queried via `gh api`, and workflow YAML / `lineage.ts` were inspected directly, but live branch-protection execution on past PRs was not audited.
- **External usability experiment scope:** The Acme Billing API experiment exercised `SKILL.md`, all `references/*.md`, and live read-only calls to the pure scripts in memory, rather than standing up a separate external GitHub repository with CI workflows.
- **No modifications made:** Per assignment boundaries, no existing controls, Cases, workflows, flags, backlog items, or product files were altered.

---

## Conclusion

**Are we building the right Controls product, and what should we change while it is still evolving?**

**We are building the right core product.** The DIRT four-type taxonomy, observation-bounded claims, fail-closed pure judges, and removable ratchet filter are sound, distinctive, and genuinely useful to both agents and humans.

**What we should change now—while it is still evolving and before external publication—is the layer above that core:**
1. **Collapse the 4 mode vocabularies and 3 status models into one clean, orthogonal model** (Type $\times$ Operational Posture $\times$ Independent Facts).
2. **Make strategies composable** (so TDD/test-allowance does not swallow Ratchet, Drift integrates with the adapter, and Soak is not hidden inside `stamp.mjs`).
3. **Strip out the remaining structural KAAL coupling** (hardcoded 7 stations, mandatory Intent `has:`, `pr.capability`, and `judge-self.mjs` in `skills/`) and prove independence by testing the packed tarball in a non-KAAL fixture.
4. **Re-synchronize the product's own surface** (`SKILL.md` links, `README.md`, `package.json` `"exports"`, no references to excluded shims, and honest self-judgment on `CTL1–CTL5`).

Making these corrections now is inexpensive and will turn KAAL Controls from a strong internal toolkit into a coherent, genuinely standalone product.
