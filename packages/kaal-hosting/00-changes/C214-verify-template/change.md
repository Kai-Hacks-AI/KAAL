# C214 change

## From

The template a person reads and the declaration that defines it can part without anyone being told: a template edited by hand, or one not regenerated when its declaration moved, is wrong in a way no one sees until a person follows it. `checkTemplates` can tell, but it throws on bad input, reads the working tree and gives no verdict; nothing runs it, and Hosting has no control.

## To

1. **One pure judge on facts.** `verifyTemplate({ declarations, templates })` returns `{ verdict: PASS | FAIL | UNKNOWN, findings, unpaired, message }`. `declarations` is the list of declared types as data, as `renderTemplate` takes them. `templates` is an object of file name to the text of the committed template (the caller reads it from a revision, never the working tree, with `readRevision`). It is pure: deterministic, no file, process, network or Git access, no host word and no pull request. The input is not changed and the answer is frozen. (hosting/F118)
2. **What it finds.** For each declared type that has a template of its name (`templateName`), the text must be exactly `renderTemplate(declaration)`. Otherwise `differs`: the finding names the file, the type and the first line that differs, counted from 1. The render is Hosting's own `renderTemplate`, so there is one definition of the bytes, and a Case fails when the judge and `checkTemplates` disagree. A CRLF, a trailing space, a missing final line end, a moved or renamed chapter, a changed guidance and a declaration line that names another type all differ. Findings are sorted by file. (hosting/F119)
3. **What it leaves to the next control.** A declared type with no template and a template with no declaration are **listed** as `unpaired` (`missing`, `undeclared`) and never judged, never left out in silence, and they do not change the verdict: they are `verify Declarations` (step 3 of Change's order). Only top-level `.md` files are templates, as `checkTemplates` reads them. If **nothing** is paired the verdict is UNKNOWN (nothing was judged), never a pass. (hosting/F120)
4. **UNKNOWN, never a pass.** Declarations that are not a list, a declaration that is not valid (the cause is `validateDeclaration`'s own words), a type declared twice, templates that are not an object, a template that is not text, or no facts at all are UNKNOWN with the cause named. An unreadable fact gives no finding of its own. (hosting/F121)
5. **The control, declared and not wired.** The record `hosting/CTL43 verify Template` is declared as designed, detective, advisory, with one intent (hosting/I26) and the minimum evidence kinds of controls/F30. It enters no flag file, no workflow, no station and no check name; it is not exported to any App or platform path. Which pull requests it runs on (those touching `.github/PULL_REQUEST_TEMPLATE/` or a declaration, and `main`), how the facts reach it (a revision's bytes, the declarations read from base so a pull request cannot loosen its own template) and its place in `flags.json` are Engineering's adaptation and Release's stations, each its own Change. (hosting/N14)

## Because

Kai's rules: one control per Change, run as PLAN, DO, ACT, then promotion; advisory first, a flip is Kai's go; the templates are only the human interface, so this control judges only the generated file and the declaration, the same one the body control reads; ids from Core. Hosting owns the generator, so Hosting owns the judge of its output, as the Skill's split says: Hosting supplies the facts and the render, Controls the mechanism and the flag, Engineering the entry.

## FAR (because of Features we have to Accept Regression)

1. Regression: Hosting's Cases T1 to T375 stay GREEN. `renderTemplate`, `checkTemplates`, `renderBody`, `validateDeclaration` and every adapter keep their behaviour; the judge calls `renderTemplate` and changes nothing of it. The one new export is `verifyTemplate`.
2. Accept list: none.
3. Feature Cases, RED today. Executable drafts in this folder (`verify-template.red.mjs`; they run on a checkout where an implementation exists, where they pass, and a mutant of each rule fails them: a trimmed comparison, a vacuous pass, an unsorted answer, a changed input, an unsorted list); the DO turns them into delivered Cases **unchanged**.
   - hosting/T1849: a template that is exactly the render passes, for every declared type, with and without intro and `visible` text.
   - hosting/T1850: ten kinds of difference are each a finding naming the file, the type and the first differing line from 1.
   - hosting/T1851: a type with no template and a template with no declaration are listed, sorted by file, say so in the message and do not change the verdict; non-templates are ignored as `checkTemplates` ignores them; nothing paired is UNKNOWN.
   - hosting/T1852: eleven unreadable facts are UNKNOWN with the cause named and no finding.
   - hosting/T1853: the judge finds exactly the `differs` that `checkTemplates` finds on the same files, and moving the declaration makes a right template wrong.
   - hosting/T1854: the same facts give the same answer in any order, the facts are not changed, the answer is frozen, and the judge's source holds no file, process, network, Git, host or body word.
   - hosting/T1855: findings are sorted by file whatever the declaration order, the message counts them, and a file is judged by its name, not by the declaration line it holds.
   - hosting/T1856: the record is declared designed, detective and advisory with hosting/I26, no flag entry names it and no workflow runs it.

## Not in this Change

Any DO. A workflow, station, check name, flag entry, ruleset or activation, and flipping the control (Kai's separate go). Reading the committed templates and declarations from a revision, and the choice of pull requests it runs on (Engineering's adaptation, Release's stations). `verify Declarations`, `verify Body`, `verify Raise` and every other control of the inventory. Regenerating or rewriting any template, and any change to the generator, a declaration or `checkTemplates`. A judgment of the content of a chapter. No WIRE, no publication.

## Questions

1. **`unpaired` outside the verdict.** The proposal is that a missing or undeclared template does not change the verdict, since `verify Declarations` owns it, but is always listed. If the CPO wants it a finding here too, it is one more kind and one more Case, and the two controls then overlap.
2. **Where the record lives.** Hosting has no `14-operations` yet; the proposal follows Change's CTL11 (`14-operations/controls/CTL43-verify-template/CTL43.md`). If Engineering's layout control wants another place, T1856 and the DO move together.
3. **Declarations not yet on `main`.** Change's and Release's declarations wait for promotion. The Cases carry Hosting's own fixtures and need none from `main`; the control cannot find anything real to pair until they land, and says UNKNOWN until then.

## DO

Not authorized by this PLAN. On the merged PLAN: `scripts/github/verify-template.ts` (the judge, the types), its export in `index.ts`, `templateName` exported with it, T1849 to T1856 as delivered Cases in `04-test/package-check/verify-template.test.mjs`, the ids in `04-test/package-check/testing.md`, the element texts (F118 to F121, A55) without a Change id in shipped docs, the intent I26, the README and operations entries, and the record `CTL43`.

## ACT

The retrospective, in the ACT template's chapters, after the DO.
