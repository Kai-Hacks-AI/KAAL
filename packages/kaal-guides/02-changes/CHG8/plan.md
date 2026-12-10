# PLAN - GUIDES `verify self`: the installed command shows that it works

## Intent

Every package has `kaal-<name> verify self` (Kai, 2026-12-08), and the standard minimum for GUIDES rc.0 is `verify self` plus the outward `verify skill <location>...` (done, CHG13). The Owner requires `verify self` as a release gate for the rc.0 publication (CHG15). This Change adds it, following what CHANGES CHG7 already put on main, so GUIDES invents no mechanism: the Skill ships its self-check Test Cases, the command runs them with Node's test runner on the deployed Skill alone, and the answer is a SHARES result.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-verify-self.md) | `kaal-guides verify self` is a usage error (`verify` takes `skill` or `eval` locations only), and the Skill ships no self-check Test Case. | [REQ14](../../11-requirements/req14.md): the Skill ships `cases/self.test.js` (built from source), and `verify self` runs it and reports PASS only when every expected Test Case ran ok; FAIL when one failed; UNKNOWN when the file or an expected Test Case is missing or skipped. |

## What the DO does

- Adds the self-check Test Cases to `13-source/skills/kaal-guides/cases/self.test.ts` (id family `SELF`, like CHANGES): the command starts and prints help; a valid Skill is judged PASS, an invalid one FAIL, a missing location ERROR; and each answer's last line is a result that `kaal-shares` accepts. They build their own fixtures in a temporary folder, read no source tree and run no other Test Case. The Skill's `kaalBuild` already copies `SKILL.md`, `references` and `evals`; the DO adds `cases` to what is built, so the Test Cases ship compiled.
- Adds `verify self` to the command, with the expected Test Case list, in the shape of `kaal-changes verify self` (counts in `detail`, one diagnostic per failed or missing item). `verify self` is exactly those two words; `verify skill` and `verify eval` keep what they do.
- Adds REQ14's permanent Test Case TC60, which drives the built command (and, to prove UNKNOWN, a copy of the built Skill with the Test Case file removed).
- Updates the Skill's help and its usage line. No change to the rules, REQ7, the place table or the workflow.

## Needs (stated, not placed; every WIRE needs the Owner's own go)

- Engineering decides whether and where CI runs `kaal-guides verify self` (the row for the standard minimum). Until then it runs where an agent runs it.
- PACKAGES carries `cases/` into the tarball through the Skill's declared build; if Pick cannot, the DO says so.

## Test Case

TC59 (GAP1) runs the built command: `verify self` is PASS with exit 0 and a conforming result; with the self Test Case file removed from a copy it is UNKNOWN with exit 2; with one expected Test Case absent from a file that is still present (its title renamed away, the rest running ok) it is UNKNOWN too, never PASS. RED today: `verify self` is a usage ERROR.

## Not decided here

Whether `verify self` should also run the permanent requirement Test Cases of the source package. It does not: those need the source tree, and the self-check is for the installed artifact. A later Change decides if more is wanted.

## No block

It touches the command, the build list and the new Test Cases only. Status: not blocked.

## Scope

GUIDES only. No workflow, WIRE, ruleset, publication or eval run.

## Amendment 1 - the placed copy resolves SHARES

TC59's two Test Cases that work on a copy of the built Skill put the copy in a bare temporary folder, where the command cannot resolve `@kaihacksai/kaal-shares` (an installed package resolves it from its own `node_modules`, and so does the Skill CHANGES places). The copy now gets the package's `node_modules` linked beside it, as CHANGES' shipped self-check does. This changes no requirement and no target: it lets the Test Case reach the behaviour it was written to show. It stays RED today and gets its failure from `verify self`, not from a failed import.
