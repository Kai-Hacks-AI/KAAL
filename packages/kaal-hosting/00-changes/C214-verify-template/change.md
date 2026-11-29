# C214 change

## From

The template a person reads and the declaration that defines it can part without anyone being told: a template edited by hand, or one not regenerated when its declaration moved, is wrong in a way no one sees until a person follows it. `checkTemplates` can tell, but it throws on bad input, reads the working tree and gives no verdict; nothing runs it, and Hosting has no control.

## To

1. **One pure judge on facts.** `verifyTemplate({ declarations, templates })` returns `{ verdict: PASS | FAIL | UNKNOWN, findings, message }`. `declarations` is the list of declared types as data, as `renderTemplate` takes them. `templates` is an object of file name to the text of the committed template (the caller reads it from a revision, never the working tree, with `readRevision`). It is pure: deterministic, no file, process, network or Git access, no host word and no pull request. The input is not changed and the answer is frozen. (hosting/F118)
2. **What it finds.** For each declared type that has a template of its name (`templateName`), the text must be exactly `renderTemplate(declaration)`. Otherwise `differs`: the finding names the file, the type and the first line that differs, counted from 1. The render is Hosting's own `renderTemplate`, so there is one definition of the bytes, and a Case fails when the judge and `checkTemplates` disagree. A CRLF, a trailing space, a missing final line end, a moved or renamed chapter, a changed guidance and a declaration line that names another type all differ. Findings are sorted by file. (hosting/F119)
3. **Unpaired is a finding of its own kind.** A declared type with no template (`missing`) and a template with no declaration (`undeclared`) are findings of kind `unpaired`, never a `differs` (nothing is compared with a file that is not there). Only top-level `.md` files are templates, as `checkTemplates` reads them. The verdict is FAIL when any finding stands: the judge is plain, and the ratchet that allows the unpaired ones known at adoption is the Controls library's, not the judge's (items 5 and 6). If **nothing** is paired the verdict is UNKNOWN (nothing was judged), never a pass, and it gives no finding of its own. (hosting/F120)
4. **UNKNOWN, never a pass.** Declarations that are not a list, a declaration that is not valid (the cause is `validateDeclaration`'s own words), a type declared twice, templates that are not an object, a template that is not text, or no facts at all are UNKNOWN with the cause named. An unreadable fact gives no finding of its own. (hosting/F121)
5. **Stable names, and a ratchet over the unpaired set.** Every finding has a unique `name` that holds its kind and file and nothing else: `differs:do.md`, `unpaired:missing:sync.md`, `unpaired:undeclared:wire.md`. The name does not move when the content or the line moves, as C21's ratchet compares by name. The `kind` tells the ratchet which findings it may allow: only `unpaired`, never `differs`. The judge knows no ratchet, census, baseline, flag or mode: its unpaired set is read from the declarations and the committed templates alone, so nothing of a branch (C185 is not on `main` yet) leaks into it. (hosting/F122)
6. **The control, declared and not wired.** The record `hosting/CTL43 verify Template` is declared as designed, `type: preventive` with `strategy: ratchet` (a ratchet is a strategy of a preventive control; advisory is its mode, which a flag sets and which this Change does not set), with `baseline-source`, `owner` and `exit` (the three the ratchet declaration holds), one intent (hosting/I26) and the minimum evidence kinds of controls/F30. It lives in `packages/kaal-hosting/14-operations/controls/CTL43-verify-template/` with its owner, as Change's CTL11 does (Kai, 29 November: controls sit where they belong). It enters no flag file, no workflow, no station and no check name, and writes **no baseline**. Which pull requests it runs on (those touching `.github/PULL_REQUEST_TEMPLATE/` or a declaration, and `main`), how the facts reach it (a revision's bytes, the declarations read from base so a pull request cannot loosen its own template) and its place in `flags.json` are Engineering's adaptation and Release's stations, each its own Change. (hosting/N14)
7. **Stacking, and the boundary of Hosting's control.** Controls sit where they belong and stack (Kai, 29 November). `verify Template`, `verify Body` (change/CTL11) and `verify Declarations` each judge their own promise, and combine on the same pull request without judging each other's: `verify Body` judges the body of a pull request against its type's declaration, whatever raised it; `verify Template` judges that the committed template is the render of the same declaration; `verify Declarations` judges that every template type has a declaration and the reverse. Each reads the one declaration and none re-reads another's result. **Hosting judges only its generator's own promise: that its output (the template) is what the declaration says.** It does not adopt its consumers' logic: whatever a consumer needs, such as the content of a pull request body, a type's rules, KAAL's policy or a route's gate, stays in that consumer's control, and no finding, field or rule of this judge asks for it. They overlap in exactly one place, the unpaired set, which `verify Template` reports now as a ratchet because Kai asked for it: new unpaired items fail, each item that gets paired shrinks the baseline, and at zero `verify Declarations` takes over or the ratchet retires (Controls' lifecycle). Until `verify Declarations` exists nothing else reports a pairing, so this is not a duplicate. (hosting/A55)

## Because

Kai's rules: one control per Change, run as PLAN, DO, ACT, then promotion; advisory first, a flip is Kai's go; the templates are only the human interface, so this control judges only the generated file and the declaration, the same one the body control reads; ids from Core. Hosting owns the generator, so Hosting owns the judge of its output, as the Skill's split says: Hosting supplies the facts and the render, Controls the mechanism and the flag, Engineering the entry.

## FAR (because of Features we have to Accept Regression)

1. Regression: Hosting's Cases T1 to T375 stay GREEN. `renderTemplate`, `checkTemplates`, `renderBody`, `validateDeclaration` and every adapter keep their behaviour; the judge calls `renderTemplate` and changes nothing of it. The one new export is `verifyTemplate`.
2. Accept list: none.
3. Feature Cases, RED today. Executable drafts in this folder (`verify-template.red.mjs`; they run on a checkout where an implementation exists, where they pass, and a mutant of each rule fails them: a trimmed comparison, a vacuous pass, an unsorted answer, a changed input, a pass on an unpaired item, a name that moves with the content, a wrong kind, a baseline that changes the answer); the DO turns them into delivered Cases **unchanged**.
   - hosting/T1849: a template that is exactly the render passes, for every declared type, with and without intro and `visible` text.
   - hosting/T1850: ten kinds of difference are each a finding naming the file, the type and the first differing line from 1.
   - hosting/T1851: a type with no template and a template with no declaration are findings of kind `unpaired`, never a `differs`, sorted by file, the message says so; non-templates are ignored as `checkTemplates` ignores them; nothing paired is UNKNOWN with no finding.
   - hosting/T1852: eleven unreadable facts are UNKNOWN with the cause named and no finding.
   - hosting/T1853: the judge finds exactly the `differs` that `checkTemplates` finds on the same files, and moving the declaration makes a right template wrong.
   - hosting/T1854: the same facts give the same answer in any order, the facts are not changed, the answer is frozen, and the judge's source holds no file, process, network, Git, host or body word.
   - hosting/T1855: findings are sorted by file whatever the declaration order, the message counts them, and a file is judged by its name, not by the declaration line it holds.
   - hosting/T1856: the record is a designed, preventive ratchet declaration with `baseline-source`, `owner` and `exit` and hosting/I26; no baseline is written, no flag entry names it and no workflow runs it.
   - hosting/T1857: every finding has a unique, stable name that holds the kind and file and no number, unchanged when the content moves, and only `unpaired` findings are of the kind a ratchet may allow.
   - hosting/T1858: the unpaired set depends on the declarations and the committed templates alone (an extra baseline, census or mode in the facts changes nothing), and the judge's source names no ratchet, census, baseline, flag, mode or controls library.

## Not in this Change

Any DO. A workflow, station, check name, flag entry, ruleset or activation, and flipping the control (Kai's separate go). **The census and the baseline:** the forced census of today's unpaired templates and types (Controls C185: `judgeCensus`, `chooseReference`), the baseline file and its first history line are written by Hosting's own adopting Change, which depends on C185 being on `main`; Controls reviews it. This Change writes none of them. Reading the committed templates and declarations from a revision, and the choice of pull requests it runs on (Engineering's adaptation, Release's stations). `verify Declarations`, `verify Body`, `verify Raise` and every other control of the inventory. Regenerating or rewriting any template, and any change to the generator, a declaration or `checkTemplates`. A judgment of the content of a chapter. No WIRE, no publication.

## Questions

Answered by Kai on 29 November 2026:

1. **Unpaired outside the verdict.** Kai: ratchet the unpaired set. At adoption a forced census (C185) records today's unpaired templates and types as the baseline; a new unpaired item is FAIL; each item that gets paired shrinks the baseline with an appended history line; at zero `verify Declarations` takes over or the ratchet retires. Done in items 3, 5 and 6; the census and baseline are the adopting Change's.
2. **Where the record lives.** Kai: controls sit where they belong, and stack, so Hosting does not adopt its consumers' logic. The record stays with its owner in `packages/kaal-hosting/14-operations/controls/`, and the stacking and the boundary are item 7. If Engineering's verify Layout (engineering/CTL2) rejects the folder, it is raised with Engineering, not worked around, and T1856 and the DO move together.

Open:

3. **Declarations not yet on `main`.** Change's and Release's declarations wait for promotion. The Cases carry Hosting's own fixtures and need none from `main`; the control cannot find anything real to pair until they land, and says UNKNOWN until then.

## DO

Not authorized by this PLAN. On the merged PLAN: `scripts/github/verify-template.ts` (the judge, the types), its export in `index.ts`, `templateName` exported with it, T1849 to T1858 as delivered Cases in `04-test/package-check/verify-template.test.mjs`, the ids in `04-test/package-check/testing.md`, the element texts (F118 to F122, A55) without a Change id in shipped docs, the intent I26, the README and operations entries, and the record `CTL43` (no baseline).

## ACT

The retrospective, in the ACT template's chapters, after the DO.
