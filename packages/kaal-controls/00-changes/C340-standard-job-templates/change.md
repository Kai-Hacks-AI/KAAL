# C340 change

## Reason

Owner (3 Dec, CPO handover 11, sections 0.3 and 1.3; direction on #3764): Content in Context by Consumer; Services and Standards from Supplier, applied to the Actors. The Actor supplies acceptable standard Job Templates; Templates define permitted configuration and variation; consumers instantiate conforming Job Definitions; multiple Definitions per Actor are permitted; consumers do not redefine the supplier's service. One initial Definition per AID Actor is a starting scope, not an enduring cardinality restriction. The CTO asked how the Template contract extends `job.md`.

## How it extends the Job model

`job.md` (C303) says a Job Template is what an Actor Strategy offers, its workflow and expected Control Set, with no consumer policy, and that the consumer specializes it into a Job Definition. This Change adds the contract between the two: the minimum structure of a Template (Actor, workflow, roles required or not, each saying what its Control must achieve and its type, permitted configuration with allowed values, whether roles may be added) and of a Definition (the Template it names by identity and immutable revision, a Control per role, configuration); one supplied detective judgement, `judgeDefinitionConformance`, of whether a Definition conforms, semantic and not only structural (CPO, #3775): a Definition supplies a suitable Control for each role, one whose declared type is the role's type and which claims to achieve what the role requires, read from the declaration of that Control, which the caller supplies as found (labels the caller adds are not evidence) (PASS; FAIL naming each problem; UNKNOWN when the Template, the Definition or the declarations are invalid, the Definition does not name this Template at this revision, or a Control has no suitability evidence); and a guide. A Definition references its Template as a Run references its Definition. The Run, its identity and its equivalence are unchanged. The fields are the minimum the judgement needs and not a schema.

## PLAN

1. I84, F312 (the judgement and the two validators in `lib/template.mjs`), F313 (the guide `references/templates.md`), A250 (the contract, with its relations record), CTL8 (the detective control, declared `designed`).
2. Cases: T2319 (A250 states the contract; GREEN with the PLAN), T2320 (the validators and the declarations), T2321 (PASS and each FAIL problem, including a Control whose declaration has the wrong type or a different purpose, with caller labels ignored, or that does not claim the achievement, and an arbitrary identifier is not PASS), T2322 (UNKNOWN, never PASS, including a Control without suitability evidence; a known FAIL is not hidden; never throws), T2323 (any number of Definitions per Template, each judged alone), T2324 (the module is independent: no import, no environment, no platform named, KAAL terminology permitted, and the judgement is the same whatever Actor a Template names), T2325 (the guide and its pointer from `adapter.md`), T2326 (CTL8 is a valid detective declaration; GREEN with the PLAN). T2320 to T2325 are RED now and listed in `planned-red.json`. CTL8 has no Case that claims it `tested`; its proof is the Cases of F312.
3. Proof before the PLAN: against this branch the six fail by assertion ("template.mjs is absent", "references/templates.md is absent"). Against scratch `template.mjs`, `templates.md` and an `adapter.md` pointer (not committed) all 154 Cases pass, and each of 38 mutations of the library is caught, among them (an invalid Template or Definition judged, the Template reference or its revision unchecked, a workflow of the Definition's own allowed, a required role not required or every role required, undeclared roles always or never allowed, configuration names or values unchecked, the verdict threshold changed, each validator rule dropped, an import, an environment read and a changed input), a role's type or achievement unchecked, a Control without evidence treated as suitable or as FAIL, a known FAIL hidden by missing evidence, an Actor-specific shortcut, and each of 10 mutations of the guide.

## Open for the CPO and CTO

1. The Templates of the three AID Actors are authored by each Actor's own alignment Change (Approve C299, Inspect C301, Dispatch C294), and the PUSH Templates by Release; this Change supplies the contract and the judgement only. Whether the first Template of each should be listed here as a follow-up is the CPO's call.
2. The DO needs `job.md` of C303 on main (the guide extends it); the PLAN itself does not.
3. Where a Template is kept (a registry or catalog) is not decided here.

## Not here

No library, Skill guide, `adapter.md` change, Template of any Actor, registry, schema, storage, Hosting mechanic, strategy alignment, consumer configuration (Engineering, C336) or PUSH definition (Release); no flag, ruleset, permission, WIRE or promotion.
