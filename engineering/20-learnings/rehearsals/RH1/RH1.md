---
id: RH1
---

# RH1 - Full KAAL: a discovery rehearsal of the whole portfolio

Definition only (version 1). Nothing has run. A run needs the Owner's separate approval of this definition, an independent executing party and the CPO's assessment afterwards.

## What it is

RH1 gives an independent agent the **full portfolio** of a pinned snapshot and the objective, and lets it discover what the packages are for and what each needs from the others. It is a *discovery instrument*: it shows how discoverable the packages are, how they compose and whether their contracts hold. It is not a cross-run comparative benchmark. Controlled, comparable scenarios are the **targeted rehearsals** (RH2 onwards), each with a deliberately selected combination and its own folder here; RH2 is intended around PLANS and CHANGES (planning a Change) and is a separate Change.

The definition names **no package, no interaction and no task**. A new, removed or renamed package changes nothing in it. A single package's own evaluation belongs to that package (`packages/<package>/20-learnings/rehearsals/`).

## What the agent derives

For each package that challenges another, a realistic piece of work that needs the other one: *challenger -> challenged*, never a package against itself. Each challenge records three dimensions, each GREEN, RED or UNKNOWN with the evidence of what was run and found:

- **discoverability**: the challenged package, its responsibility and its command were found from what the portfolio provides;
- **composability**: the outputs of one package were usable as the inputs of the other in the work;
- **interoperability**: the contracts between them held (for example the SHARES command contract and the report formats).

## Arms

A: no KAAL. B: the packages installed, every executable present and working, guidance withheld. C: B with the Skills and the pointing `AGENTS.md`. Arm B never removes capability; where it cannot run a command the cell is UNKNOWN.

## Coverage

Observations accumulate in the shared [`coverage.json`](../coverage.json) as ordered pairs, each direction and each dimension separately, over several runs. An absent cell is untested; not-applicable needs a rationale; observed names the run. A run adds observations only after the CPO's assessment.

## Pinning, identity, evidence

See `evals.json`: one full `main` commit per run (collector packages listed apart with branch and tip), tarball and Skill digests, the model and runtime as reported (none named here), a fresh scrubbed session per cell, transcripts kept by the executing party by digest, run records committed under `runs/<runId>/` only after assessment. Nothing of dry run 261207-01 is imported.
