# C297 change

## Design

A rule in the layout template, as data, on the `13-source` entry: `scriptsLayout: { executable: "scripts/<executable>", library: "scripts/lib/<library>", executableMarker: "shebang" }`, and one sentence in `references/package-layout.md`.

A pure judgement `judgeScriptsLayout(files)` in the Skill, `skills/kaal-engineering/scripts/lib/scripts-layout.mjs`, itself a library, so Engineering follows its own rule. `files` is the list of `{ path, shebang }` for the files under a Skill's `scripts/`, with the path relative to `scripts/` and `shebang` true when the file starts with `#!`. It returns `{ verdict, findings }`: FAIL with `<path>:library-outside-lib`, `<path>:executable-in-lib` or `<path>:outside-layout`; PASS with none; UNKNOWN when the list cannot be read. The caller reads the files, as `check-layout.mjs` does for the layout; the judgement reads nothing.

The rule is rigid and the discovery is dynamic (RIGID): no list of scripts is kept in the repository, and the Cases verify behaviour on fixtures, not on the composition of one package.

## Five Cases, RED in this PLAN (`.red.mjs`)

- T2118: the template declares the rule as data (RED: the template has no `scriptsLayout`).
- T2119: executables directly in `scripts/` and libraries in `scripts/lib/` pass.
- T2120: a library directly in `scripts/` is a finding.
- T2121: an executable in `scripts/lib/` is a finding.
- T2122: a listing that cannot be read is UNKNOWN.

T2119 to T2122 are RED because `scripts-layout.mjs` is absent. All five are GREEN in a scratch tree with the module and the template edit.

## Not here

No package is moved and no adoption is made: no ratchet, baseline or control over the real packages. Each capability owner resolves its own non-compliance later, and a Controls ratchet drives it to zero. No WIRE, ruleset or schedule change.

## Amendment 1 (CPO review)

Wording only; no Case changes. The shebang is the mandatory marker of an executable by convention, so the rule is checkable; it is not an inherent difference between executable code and a library (F274 clause 1). Existing compatibility shim paths stay where they are until their callers migrate (F274, last paragraph). Migration and ratchet adoption stay separate from this Change.

## Amendment 2 (found in the DO, revised after the CPO hold on #3664)

The judgement stays a library, `skills/kaal-engineering/scripts/lib/scripts-layout.mjs`, as first planned, so Engineering follows its own rule and executable and library responsibilities are not mixed. T2118 to T2122 are unchanged from the first PLAN apart from one assertion in T2119 to T2122 that the module exports `judgeScriptsLayout`, so the RED is an assertion.

Why N19 and N20 change. engineering/N19 (T1177) and N20 (T1227) require the Skill to hold the one layout check and no other script. The Agent Skills specification does not ask for that: `scripts/` is "Optional: executable code", with no limit on how many files and no layout inside it, and "a skill directory may contain any files and directories beyond the required SKILL.md" (agentskills.io/specification, read today). The limit is KAAL's own and historical: the first version was scoped as one private package, one Skill and one script (N19, N20 "the layout check of C25 is the one script"), to keep the first version small. It carries no enduring product rationale. So N19 and N20 are amended, not worked around: the Skill holds the layout check and the libraries it needs in `scripts/lib/`, and still no control and no code outside the Skill. T1177 and T1227 change to allow exactly that: `scripts/` holds `check-layout.mjs` and `lib/`, and `lib/` holds libraries only (no shebang).

Engineering itself. The Skill's one executable, `check-layout.mjs`, sits directly in `scripts/` and starts with a shebang, as the rule says. It still exports `judgeLayout` and `judgeWorkspace` beside its command line; moving those into `scripts/lib/` is a separate later Change, noted here and not made in this one.
