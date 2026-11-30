# Accepted reds

Knowing a Defect is not accepting its red. A Case that points at a recorded Defect and is `RED` shows that the Defect exists (`confirmed`); it does not make a red tolerable on main. Acceptance is a deliberate record that the adopter owns: a file `{ "schema": "…", "entries": [{ "id": "<case id>", "reference": "<defect id>" }] }` (the one format of every red list; the kind is the file, never a field), one entry for each accepted red. It lives in the adopter's instance, never in a package, and the caller hands it over with `--accepted <file>`; the Skill knows no path. The list holds no state, evidence or reason.

An entry is valid only if the Defect has a record in the places handed over, the Case points at that Defect, and the Case is a runnable `T<n>.test.mjs`. A parked `.red.mjs` is never run, so it cannot be accepted.

The script prints `accepted <defect> <case> <outcome>` for a valid entry, with the Case's own outcome so that a Case that turned `GREEN` stays visible, and `refused <reason> <defect> <case>` otherwise. The reasons are `malformed`, `duplicate`, `no-defect-record`, `case-does-not-point-at-defect` and `case-not-runnable`. While discovery is incomplete, a missing record or pointer is `unverified`, since it may sit in the location that could not be read. A refusal or an unverified entry exits 2. The script never writes the list.

Growing the list is a deliberate change made in a PLAN. Whether a listed Case is allowed on main, and that fixing a Defect voids its acceptance, are for the gate and the adopter to judge. Defect reports evidence only.
