---
name: exploratory-verdict-gates
description: follow-up of CHG31: gates that must not read an exploratory structural PASS as qualification
---
# Backlog: gates that read the exploratory note

CHG31 lets a definition declare itself exploratory (REQ27). Its verdicts carry the note `EXPLORATORY_NOT_QUALIFYING` and a structural PASS is not a qualification. GUIDES does not enforce what a consumer's gate does with that verdict, and changes no gate.

Needs where enforcement belongs, for the owners to decide:
- Any release-readiness or promotion gate that accepts an evaluation as evidence of readiness must refuse a verdict that carries the note, and must name the evaluation it accepts.
- Reports that summarise evaluations should show exploratory results as such, never in one column with qualifying ones.

Backlog item only: no PLAN, no Change.
