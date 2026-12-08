# C214 baseline

The baseline is `main` with hosting/C113 (the generator) and hosting/C114 to C212 as they stand.

- `renderTemplate(declaration)` gives the exact bytes of a template: the declaration line, the intro and `visible` text when declared, each chapter with its guidance in a comment. `checkTemplates(declarations, directory)` reads a directory and reports `missing`, `differs` and `undeclared` per file, throwing on an invalid declaration. It decides nothing about a verdict and reads the working tree, so it does not say which revision it judged.
- Nothing runs it on a pull request. The seven templates in `.github/PULL_REQUEST_TEMPLATE/` (plan, do, act, wire, promotion, sync, hotfix) are still hand written; Change's declarations for PLAN, DO, ACT, SYNC and HOTFIX, and Release's for WIRE and PROMOTION, are on collectors and wait for promotion. Today the control would find nothing to pair on `main`, and says so rather than pass.
- Hosting has no record of a control, no judge that answers PASS, FAIL or UNKNOWN, and no part in `flags.json`. The ownership split of Kai: Hosting supplies the facts and the generator, Controls the mechanism (adapter, flags, ratchet library), Engineering the KAAL adaptation and the flag entry, Release the stations.
- Step 3 of Change's order, `verify Declarations` (a type with no template, a template with no declaration), is a different control and is not started.
