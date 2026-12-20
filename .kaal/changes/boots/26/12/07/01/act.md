# ACT - KAAL BOOTS CHG10, the BOOTS command is a script of its Skill

This retrospective closes CHG10 of `@kaihacksai/kaal-boots@0.0.1-rc.0`: the PLAN [#4256](https://github.com/Kai-Hacks-AI/KAAL/pull/4256), its amendments [#4275](https://github.com/Kai-Hacks-AI/KAAL/pull/4275) and [#4512](https://github.com/Kai-Hacks-AI/KAAL/pull/4512), and the DO [#4521](https://github.com/Kai-Hacks-AI/KAAL/pull/4521). Nothing is published and nothing is claimed about main before the promotion. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

The two target Cases were written before the code and stayed true: TC37 goes through the packed BOOTS and copies the Skill folder alone, so it caught the real defect, not a layout preference. The Owner's rule (a Skill has its scripts) and the PACKAGES distribution standard pointed the same way, and the move needed no change to command behaviour: 12 of 12 Cases were GREEN on the first complete run after the Case locations followed. Rehearsing the Skill three times found two real problems an agent would have met (the SHARES check was not reachable from the consumer root, and the Skill's paths were unclear), and fixing them before recording cost minutes.

## Learned

The PLAN called CHG10 optional for rc.0 and said the rc.0 path worked with today's entry point. It did not hold: PACKAGES CHG19 puts a bundled dependency inside the Skill, so the packed BOOTS with `dist/kaal.js` could not find SHARES and every Case that installs it failed on main. The standard was agreed on 7 Dec; I should have planned the move on the rc.0 path then, and checked what PACKAGES was about to promote. Owner lesson: before keeping something outside a standard, check what main already enforces. A Case that locates a moved thing is a Case change and needs its own amendment before the DO (4512), and PACKAGES leaves no dependency in the delivered manifest of a package whose Skill carries the library, so the declaration is read from the source manifest. A Skill's digest now covers the compiled script and the library it carries, so any change to them needs a new rehearsal run.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| `kaal init` works from a Skill copied alone | UNKNOWN | The CASE standard (`case/`) stays at the package level, outside the Skill. Pick reports it as outside; a Skill-only copy cannot find it. A separate Change (CPO: portability stays a release-readiness follow-up). |
| BOOTS speaks the current SHARES `verify result` | UNKNOWN | The bundled SHARES is the rc.0 tarball with `check <file>`; migration to `verify result` waits for SHARES rc.0 and is a release-readiness follow-up. |
| The Skill is rehearsed with more than one agent and without the Skill | UNKNOWN | One Sonnet run (N=1, Skill only) is recorded. |
| SHARES ships type declarations | UNKNOWN | BOOTS carries `libs/shares.d.ts` inside the Skill until SHARES does. |
| CI shows the BOOTS Cases GREEN | UNKNOWN | Not observed on CI; the 12 of 12 are a local run on the collector's own PACKAGES. |

## Longed For

Promotion of CHG10 so the installed command works on main again; the CASE standard inside the Skill; SHARES type declarations and `verify result`.
