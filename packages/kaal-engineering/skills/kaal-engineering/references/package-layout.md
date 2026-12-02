# Package layout

The layout of a capability's folder. This capability owns it. The data is in [package-layout.json](package-layout.json); this page explains it. It moves no existing package: migration comes later, package by package.

## One layout, three places

`packages/<cap>`, `engineering/<cap>` and `.kaal/<cap>` share one layout. The package is deployed: N+1 goes to `engineering/`, and N goes through npmjs to `.kaal/`. A repository with no packages of KAAL has only `.kaal/<cap>`.

## The order

The folders before the concerns steer the work: `00-backlog`, `01-changes` and `02-learnings`. `02-learnings` holds what the capability learned, in four sibling folders: `retros`, the retrospective of each collector (`RT<n>`, kaal-retro's object); `research`, what is out there (`R<n>`, kaal-research's); `rehearsals`, our own ideas run and observed (`RH<n>`, also kaal-research's, as a second Skill); and `reviews`, targeted reviews deemed worth keeping (`RV<n>`, kaal-review's, which decides what is worthy). The owner of each object also says what verifies one; the layout only gives the place, and `14-operations` holds none of them. Then the concerns follow one order, each answering the one before: `10-intent`, `11-requirements`, `12-architecture`, `13-source`, `14-operations` and `15-defects`.

`14-operations` is where the package is run and what that shows. It holds `controls`, the controls over the package itself, and may hold `runs`, a fallback record kept only where evidence cannot be re-run or re-derived. Two things are stated apart. What a folder may hold is its list of children, and a closed folder (`13-source`, `14-operations`, `02-learnings`) holds nothing else. What verifies a folder is its `verifiedBy`, and for `14-operations` that is `controls`: a package that has the folder must hold them, and a package with no `14-operations` is not judged for it.

## In or out of the specification

The check says in or out, in both directions. **Missing:** a part the template marks `required` and the folder lacks. For `packages/<cap>` the required parts are the root files `AGENTS.md`, `README.md` and `package.json` and the folders `10-intent` to `14-operations`. `00-backlog`, `01-changes`, `02-learnings` and `15-defects` are optional, because their absence can be legitimate, and git holds no empty folder. **Too much:** a tracked root file or a folder that the template does not name, numbered or not; a file or folder common today is out until it is moved under `13-source` or the template names it. A required home is not proof that its content works: what verifies a folder stays its `verifiedBy`. `engineering/<cap>` and `.kaal/<cap>` share this vocabulary but not necessarily this required set (a consumer place does not need `package.json`); their requirements are defined when the check is extended to them.

## Machinery and content

- **Machinery** is `AGENTS.md`, `13-source` (the Skill, the scripts, and in `workflows` the source of each workflow the capability owns, which a WIRE installs under `.github/workflows` without change) and what is built from it into `dist`. It is written only in `packages/` and deployed elsewhere. Outside `packages/`, a hand edit is waste, and the copy must match its source. In a Skill, an executable sits directly in `scripts/<executable>` and a pure library in `scripts/lib/<library>`. By convention every executable starts with a shebang; that marker makes the rule checkable and is not an inherent difference between executable code and a library. A compatibility shim keeps its old path until its callers migrate.
- **Content** is `00-backlog` to `15-defects`, including the controls in `14-operations`. It is content in context: owned locally, never deployed and never compared. In a package it is the capability's own. In `engineering/` and `.kaal/` it is the consumer's data, produced by the capability. A defect about our repository lives in `engineering/<cap>/15-defects`, since defects are local and the Defect Skill only helps find them.

## Four AGENTS.md

Each serves a different thing, so there can be more than one. The repository root sits on top:

- `AGENTS.md` at the repository root guides work across the repository.
- `packages/AGENTS.md` guides work across packages.
- `packages/<cap>/AGENTS.md` guides work on that package. It is not shipped.
- `packages/<cap>/dist/AGENTS.md` ships with the package and guides consumers who use the capability. It is built from `13-source`, never edited.

`dist/AGENTS.md` is the Agent level above the Skill (BASS: Bare to Agent, then Agent to Skill). It tells a consumer's Agent that the capability exists and points to `skills/<name>/SKILL.md`; the Skill and its references guide the use, and the Agent file does not repeat them. A package's own `AGENTS.md` guides work on the package, and `SKILL.md` with its references guides use.

## Controls

A control is contextual, not a shippable product. The consumer establishes and owns its controls, their evidence and their operational state. Each control links to the Intent it serves, and through that Intent and its Requirements and Architecture the consumer finds the machinery of the capabilities that help. The capability ships reusable solution elements and machinery. So `14-operations/controls` in a package holds controls over that package itself, never controls shipped for consumers.

## Verified by

Intent, requirements, architecture and defects each say what verifies that they are done, and their folder carries it in `test-cases/`. The source is verified by its `unit-tests/`. Only scripts, unit tests and test-cases are deterministic; the rest is validated by review.

## Review items

A Review item (`V<n>.md`) validates a subject by judgement. It sits beside the subject it validates, as a Case sits beside the subject it verifies: in a folder `review-items` inside the folder that holds the subject (`10-intent`, `11-requirements`, `12-architecture`, `13-source`, `14-operations` or `15-defects`). The folder is optional, never required, and never the verifier of its folder. What a Review item is, and who reads it, belongs to kaal-review.

## Write areas

`write-areas.json`, beside `package-layout.json`, says which phase writes which path of a capability root: PLAN, DO or ACT. DO is source only (`13-source` and the package root files). A path belongs to the phase of the longest row it lies under, and a path no row names belongs to no phase and is reported, never guessed. Two kinds of row carry no phase: `01-changes`, delegated to kaal-change, and a control's `baseline.json`, an allowance transition owned by Controls. The file states where a path may be written, never whether the write is authorized. It also lists the pull request types and the areas each may carry. Legacy folder names resolve through a short alias list.

## Rules

- The numbers only order the folders for people.
- `14-operations/controls` holds only controls over the package itself. A control about how a consumer runs its repository is consumer space.
- `dist` is generated from `13-source`, never edited and not committed.
